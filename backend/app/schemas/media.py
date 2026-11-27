from datetime import datetime
from uuid import UUID

from app.models.media import MediaAsset, public_url
from app.schemas.news import ApiModel


class MediaAssetOut(ApiModel):
    id: UUID
    # What articles store to refer to this image: "uploads/<id>".
    object_key: str
    original_filename: str | None
    mime_type: str
    byte_size: int
    width: int
    height: int
    credit_line: str | None
    uploaded_by: str | None
    in_use: bool
    created_at: datetime
    # Paths on the website (proxied by Next.js).
    url: str
    thumbnail_url: str
    download_url: str

    @classmethod
    def from_asset(cls, asset: MediaAsset, in_use: bool) -> "MediaAssetOut":
        key = asset.object_key
        return cls(
            id=asset.id,
            object_key=key,
            original_filename=asset.original_filename,
            mime_type=asset.mime_type,
            byte_size=asset.byte_size,
            width=asset.width,
            height=asset.height,
            credit_line=asset.credit_line,
            uploaded_by=asset.created_by.name if asset.created_by else None,
            in_use=in_use,
            created_at=asset.created_at,
            url=public_url(key, "article"),
            thumbnail_url=public_url(key, "thumb"),
            download_url=public_url(key, "download"),
        )
