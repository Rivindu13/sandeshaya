"""
Images.

    POST   /cms/media            upload (Admin, or Editors with "media.upload")
    GET    /cms/media            the media library
    DELETE /cms/media/{id}       remove an unused image (Admin or uploader)
    GET    /media/{id}/{file}    public renditions: article.webp, thumb.webp, download.jpg

Originals are stored privately and are never served.
"""

from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile, status
from sqlalchemy import exists, or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_permission
from app.core.rate_limit import check_rate_limit
from app.db.session import get_db
from app.models.ad import Ad
from app.models.article import Article
from app.models.audit import audit
from app.models.enums import EditorPermission, UserRole
from app.models.media import MediaAsset
from app.models.user import User
from app.schemas.media import MediaAssetOut
from app.services.images import MAX_UPLOAD_BYTES, ImageRejected, process_upload
from app.services.storage import get_storage

cms_router = APIRouter(prefix="/api/v1/cms/media", tags=["CMS: Media"])
public_router = APIRouter(prefix="/api/v1/media", tags=["Public Media"])

can_upload = require_permission(EditorPermission.MEDIA_UPLOAD)

PUBLIC_FILES = {
    "article.webp": ("article", "image/webp"),
    "thumb.webp": ("thumb", "image/webp"),
    "download.jpg": ("download", "image/jpeg"),
}


def _out(asset: MediaAsset, db: Session) -> MediaAssetOut:
    return MediaAssetOut.from_asset(asset, in_use=_in_use(db, asset))


def _in_use(db: Session, asset: MediaAsset) -> bool:
    """Used by an article (cover or body photo) or as an ad banner."""
    key = asset.object_key
    in_article = db.scalar(select(exists().where(
        or_(Article.cover_image_key == key, Article.body_photo_key == key)
    )))
    return bool(in_article or db.scalar(select(exists().where(Ad.image_key == key))))


@cms_router.post("", response_model=MediaAssetOut, status_code=status.HTTP_201_CREATED)
def upload_image(
    file: UploadFile = File(...),
    credit_line: str | None = Form(default=None, max_length=255),
    user: User = Depends(can_upload),
    db: Session = Depends(get_db),
):
    # A plain (sync) function: FastAPI runs it in a worker thread, so
    # resizing a large photo doesn't hold up other requests.
    check_rate_limit(f"upload:user:{user.id}", limit=60, window_seconds=60 * 60)

    # Read at most one byte past the limit, so huge uploads are cut off early.
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    try:
        processed = process_upload(data)
    except ImageRejected as error:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, str(error)) from error

    # Random id chosen here: it is part of every storage key (never the
    # browser's file name), so nobody can guess or overwrite another image.
    asset_id = uuid4()
    asset = MediaAsset(
        id=asset_id,
        original_key=f"private/originals/{asset_id}.{processed.extension}",
        original_filename=(file.filename or "")[:255] or None,
        mime_type=processed.mime_type,
        byte_size=len(data),
        width=processed.width,
        height=processed.height,
        checksum=processed.checksum,
        credit_line=(credit_line or "").strip() or None,
        status="ready",
        created_by_id=user.id,
    )
    db.add(asset)

    storage = get_storage()
    written: list[str] = []
    try:
        storage.put(asset.original_key, data, processed.mime_type)
        written.append(asset.original_key)
        for rendition in processed.renditions:
            key = asset.rendition_key(rendition.name)
            storage.put(key, rendition.data, rendition.content_type)
            written.append(key)
        audit(db, user, "media.upload", "media", asset.id,
              filename=asset.original_filename, bytes=asset.byte_size)
        db.commit()
    except Exception:
        db.rollback()
        for key in written:  # don't leave orphaned files behind
            storage.delete(key)
        raise

    return _out(asset, db)


@cms_router.get("", response_model=list[MediaAssetOut])
def list_images(
    limit: int = Query(default=100, ge=1, le=500),
    user: User = Depends(can_upload),
    db: Session = Depends(get_db),
):
    assets = db.scalars(
        select(MediaAsset)
        .options(joinedload(MediaAsset.created_by))
        .where(MediaAsset.status == "ready")
        .order_by(MediaAsset.created_at.desc())
        .limit(limit)
    ).all()
    return [_out(a, db) for a in assets]


@cms_router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_image(asset_id: UUID, user: User = Depends(can_upload), db: Session = Depends(get_db)):
    asset = db.get(MediaAsset, asset_id)
    if asset is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Image not found.")
    if user.role != UserRole.ADMIN and asset.created_by_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only delete images you uploaded.")
    if _in_use(db, asset):
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            "This image is used in an article or an ad. Remove it there first.",
        )

    keys = [asset.original_key] + [asset.rendition_key(n) for n in ("article", "thumb", "download")]
    audit(db, user, "media.delete", "media", asset.id, filename=asset.original_filename)
    db.delete(asset)
    db.commit()
    storage = get_storage()
    for key in keys:
        storage.delete(key)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@public_router.get("/{asset_id}/{filename}")
def serve_rendition(asset_id: UUID, filename: str, db: Session = Depends(get_db)):
    if filename not in PUBLIC_FILES:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")
    asset = db.get(MediaAsset, asset_id)
    if asset is None or asset.status != "ready":
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")

    name, content_type = PUBLIC_FILES[filename]
    data = get_storage().get(asset.rendition_key(name))
    if data is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Not found.")

    headers = {
        # A day of caching keeps pages fast while letting a removed photo
        # (e.g. a takedown) disappear from browsers within 24 hours. Raise it
        # once a CDN with purge support is in front of the site.
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
    }
    if name == "download":
        headers["Content-Disposition"] = f'attachment; filename="sandeshaya-{asset.id}.jpg"'
    return Response(content=data, media_type=content_type, headers=headers)
