"""
Advertisements.

    GET    /ads                     public: campaigns showing now, by placement
    POST   /ads/{id}/impression     an ad was seen   (once per browser per 30 min)
    POST   /ads/{id}/click          an ad was clicked; returns where to go

    GET    /cms/ads                 every placement's campaign   (Admin, or "ads.manage")
    PUT    /cms/ads/{slot}          create or replace a placement's campaign
    PATCH  /cms/ads/{slot}          pause / resume
    DELETE /cms/ads/{slot}          remove the campaign
"""

from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import or_, select, update
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_permission
from app.core.rate_limit import check_rate_limit, client_ip, first_time
from app.db.session import get_db
from app.models.ad import Ad
from app.models.audit import audit
from app.models.enums import EditorPermission
from app.models.media import MediaAsset, media_id_from_key
from app.models.user import User
from app.schemas.ads import AdActiveIn, AdClickOut, AdIn, CmsAd, PublicAd, Slot
from app.services.readers import ip_hash, reader_hash

public_router = APIRouter(prefix="/api/v1/ads", tags=["Public Ads"])
cms_router = APIRouter(prefix="/api/v1/cms/ads", tags=["CMS: Ads"])

can_manage = require_permission(EditorPermission.ADS_MANAGE)
COUNT_WINDOW_SECONDS = 30 * 60


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _status(ad: Ad, now: datetime) -> str:
    if ad.ends_at and ad.ends_at <= now:
        return "ended"
    if not ad.is_active:
        return "paused"
    if ad.starts_at and ad.starts_at > now:
        return "scheduled"
    return "live"


def _cms_out(ad: Ad, now: datetime) -> CmsAd:
    return CmsAd(
        id=ad.id, slot=ad.slot, title=ad.title, image_url=ad.banner_url,
        image_object_key=ad.image_key, external_image_url=ad.image_url,
        destination_url=ad.destination_url, is_active=ad.is_active,
        starts_at=ad.starts_at, ends_at=ad.ends_at, status=_status(ad, now),
        impressions=ad.impressions, clicks=ad.clicks,
        updated_by=ad.updated_by.name if ad.updated_by else None, updated_at=ad.updated_at,
    )


def _live_ad(db: Session, ad_id) -> Ad:
    now = _now()
    ad = db.get(Ad, ad_id)
    if ad is None or _status(ad, now) != "live":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ad not found.")
    return ad


def _who(request: Request) -> str:
    return reader_hash(request) or ip_hash(request)


# --- Public ------------------------------------------------------------------

@public_router.get("", response_model=list[PublicAd])
def live_ads(db: Session = Depends(get_db)):
    now = _now()
    ads = db.scalars(
        select(Ad).where(
            Ad.is_active.is_(True),
            or_(Ad.starts_at.is_(None), Ad.starts_at <= now),
            or_(Ad.ends_at.is_(None), Ad.ends_at > now),
        )
    ).all()
    return [
        PublicAd(id=a.id, slot=a.slot, title=a.title, image_url=a.banner_url, destination_url=a.destination_url)
        for a in ads
    ]


@public_router.post("/{ad_id}/impression", status_code=status.HTTP_204_NO_CONTENT)
def record_impression(ad_id: UUID, request: Request, db: Session = Depends(get_db)):
    ad = _live_ad(db, ad_id)
    check_rate_limit(f"ad-imp:ip:{client_ip(request)}", limit=300, window_seconds=60)
    if first_time(f"ad-imp:{_who(request)}:{ad.id}", COUNT_WINDOW_SECONDS):
        db.execute(update(Ad).where(Ad.id == ad.id).values(impressions=Ad.impressions + 1))
        db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@public_router.post("/{ad_id}/click", response_model=AdClickOut)
def record_click(ad_id: UUID, request: Request, db: Session = Depends(get_db)):
    """Counts the click (once per browser per 30 minutes) and returns the
    advertiser's address, which the site then redirects to."""
    ad = _live_ad(db, ad_id)
    check_rate_limit(f"ad-click:ip:{client_ip(request)}", limit=60, window_seconds=60)
    if first_time(f"ad-click:{_who(request)}:{ad.id}", COUNT_WINDOW_SECONDS):
        db.execute(update(Ad).where(Ad.id == ad.id).values(clicks=Ad.clicks + 1))
        db.commit()
    return AdClickOut(destination_url=ad.destination_url)


# --- CMS ---------------------------------------------------------------------

@cms_router.get("", response_model=list[CmsAd])
def list_ads(user: User = Depends(can_manage), db: Session = Depends(get_db)):
    now = _now()
    ads = db.scalars(select(Ad).options(joinedload(Ad.updated_by))).all()
    return [_cms_out(a, now) for a in ads]


@cms_router.put("/{slot}", response_model=CmsAd)
def save_ad(slot: Slot, body: AdIn, user: User = Depends(can_manage), db: Session = Depends(get_db)):
    if body.image_object_key:
        media_id = media_id_from_key(body.image_object_key)
        asset = db.get(MediaAsset, media_id) if media_id else None
        if asset is None or asset.status != "ready":
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY,
                                "That banner isn't in the media library. Please upload it again.")

    ad = db.scalar(select(Ad).where(Ad.slot == slot))
    is_new = ad is None
    if is_new:
        ad = Ad(slot=slot)
        db.add(ad)
    elif ad.destination_url != body.destination_url or ad.image_key != body.image_object_key \
            or ad.image_url != body.image_url:
        # A different campaign in this placement starts its stats afresh.
        ad.impressions = ad.clicks = 0

    ad.title = body.title
    ad.destination_url = body.destination_url
    ad.image_key = body.image_object_key
    ad.image_url = None if body.image_object_key else body.image_url
    ad.is_active = body.is_active
    ad.starts_at = body.starts_at
    ad.ends_at = body.ends_at
    ad.updated_by_id = user.id
    db.flush()
    audit(db, user, "ad.create" if is_new else "ad.update", "ad", ad.id, slot=slot,
          title=ad.title, destination=ad.destination_url, active=ad.is_active)
    db.commit()
    db.refresh(ad)
    return _cms_out(ad, _now())


@cms_router.patch("/{slot}", response_model=CmsAd)
def set_ad_active(slot: Slot, body: AdActiveIn, user: User = Depends(can_manage), db: Session = Depends(get_db)):
    ad = db.scalar(select(Ad).where(Ad.slot == slot))
    if ad is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No campaign in this placement.")
    if ad.is_active != body.is_active:
        ad.is_active = body.is_active
        ad.updated_by_id = user.id
        audit(db, user, "ad.resume" if body.is_active else "ad.pause", "ad", ad.id, slot=slot, title=ad.title)
    db.commit()
    db.refresh(ad)
    return _cms_out(ad, _now())


@cms_router.delete("/{slot}", status_code=status.HTTP_204_NO_CONTENT)
def remove_ad(slot: Slot, user: User = Depends(can_manage), db: Session = Depends(get_db)):
    ad = db.scalar(select(Ad).where(Ad.slot == slot))
    if ad is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No campaign in this placement.")
    audit(db, user, "ad.delete", "ad", ad.id, slot=slot, title=ad.title,
          impressions=ad.impressions, clicks=ad.clicks)
    db.delete(ad)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
