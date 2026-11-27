"""
Breaking-news ticker.

    GET    /ticker              public: live alerts, highest priority first
    GET    /cms/ticker          every alert with its status
    POST   /cms/ticker          add an alert           (Admin, or "ticker.manage")
    PATCH  /cms/ticker/{id}     pause/resume, priority, expiry
    DELETE /cms/ticker/{id}     remove

Every change is written to the audit log.
"""

from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_permission
from app.db.session import get_db
from app.models.audit import audit
from app.models.enums import EditorPermission
from app.models.ticker import TickerItem
from app.models.user import User
from app.schemas.ticker import CmsTickerItem, PublicTickerItem, TickerItemIn, TickerItemUpdate

public_router = APIRouter(prefix="/api/v1/ticker", tags=["Public Ticker"])
cms_router = APIRouter(prefix="/api/v1/cms/ticker", tags=["CMS: Ticker"])

can_manage = require_permission(EditorPermission.TICKER_MANAGE)
PRIORITY_NAMES = {0: "normal", 1: "high", 2: "urgent"}
MAX_PUBLIC_ITEMS = 10


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _status(item: TickerItem, now: datetime) -> str:
    if item.expires_at is not None and item.expires_at <= now:
        return "expired"
    return "live" if item.is_active else "paused"


def _cms_out(item: TickerItem, now: datetime) -> CmsTickerItem:
    return CmsTickerItem(
        id=item.id, text=item.text, link_url=item.link_url, priority=item.priority,
        created_at=item.created_at, is_active=item.is_active, expires_at=item.expires_at,
        status=_status(item, now), created_by=item.created_by.name if item.created_by else None,
        updated_at=item.updated_at,
    )


def _future(value: datetime | None) -> datetime | None:
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    if value <= _now():
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "The expiry time must be in the future.")
    return value


@public_router.get("", response_model=list[PublicTickerItem])
def live_ticker(db: Session = Depends(get_db)):
    now = _now()
    return db.scalars(
        select(TickerItem)
        .where(
            TickerItem.is_active.is_(True),
            or_(TickerItem.expires_at.is_(None), TickerItem.expires_at > now),
        )
        .order_by(TickerItem.priority.desc(), TickerItem.created_at.desc())
        .limit(MAX_PUBLIC_ITEMS)
    ).all()


@cms_router.get("", response_model=list[CmsTickerItem])
def list_ticker(
    limit: int = Query(default=100, ge=1, le=500),
    user: User = Depends(can_manage),
    db: Session = Depends(get_db),
):
    now = _now()
    items = db.scalars(
        select(TickerItem)
        .options(joinedload(TickerItem.created_by))
        .order_by(TickerItem.created_at.desc())
        .limit(limit)
    ).all()
    # Live first (in the order readers see them), then paused, then expired.
    rank = {"live": 0, "paused": 1, "expired": 2}
    items = sorted(items, key=lambda i: (rank[_status(i, now)], -i.priority, -i.created_at.timestamp()))
    return [_cms_out(i, now) for i in items]


@cms_router.post("", response_model=CmsTickerItem, status_code=status.HTTP_201_CREATED)
def create_ticker_item(body: TickerItemIn, user: User = Depends(can_manage), db: Session = Depends(get_db)):
    item = TickerItem(
        text=body.text, link_url=body.link_url, priority=body.priority,
        expires_at=_future(body.expires_at), is_active=True, created_by_id=user.id,
    )
    db.add(item)
    db.flush()
    audit(db, user, "ticker.create", "ticker_item", item.id, text=item.text,
          priority=PRIORITY_NAMES[item.priority],
          expires_at=item.expires_at.isoformat() if item.expires_at else None)
    db.commit()
    db.refresh(item)
    return _cms_out(item, _now())


@cms_router.patch("/{item_id}", response_model=CmsTickerItem)
def update_ticker_item(item_id: UUID, body: TickerItemUpdate, user: User = Depends(can_manage),
                       db: Session = Depends(get_db)):
    item = db.get(TickerItem, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ticker alert not found.")

    changes: dict = {}
    if body.is_active is not None and body.is_active != item.is_active:
        item.is_active = body.is_active
        audit(db, user, "ticker.resume" if body.is_active else "ticker.pause", "ticker_item",
              item.id, text=item.text)
        changes["is_active"] = body.is_active
    if body.priority is not None and body.priority != item.priority:
        changes["priority"] = PRIORITY_NAMES[body.priority]
        item.priority = body.priority
    if body.clear_expiry:
        item.expires_at = None
        changes["expires_at"] = None
    elif body.expires_at is not None:
        item.expires_at = _future(body.expires_at)
        changes["expires_at"] = item.expires_at.isoformat()
    if set(changes) - {"is_active"}:
        audit(db, user, "ticker.update", "ticker_item", item.id, text=item.text,
              **{k: v for k, v in changes.items() if k != "is_active"})

    db.commit()
    db.refresh(item)
    return _cms_out(item, _now())


@cms_router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticker_item(item_id: UUID, user: User = Depends(can_manage), db: Session = Depends(get_db)):
    item = db.get(TickerItem, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Ticker alert not found.")
    audit(db, user, "ticker.delete", "ticker_item", item.id, text=item.text)
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
