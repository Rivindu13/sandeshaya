"""
One uploaded image. Only metadata lives here; the bytes are in storage
(services/storage.py). Articles refer to an image by its `object_key`,
"uploads/<id>", which never changes.
"""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, CheckConstraint, DateTime, ForeignKey, Integer, String, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class MediaAsset(Base):
    __tablename__ = "media_assets"

    __table_args__ = (
        CheckConstraint("status IN ('ready', 'failed')", name="ck_media_assets_status"),
        CheckConstraint("byte_size > 0", name="ck_media_assets_byte_size"),
    )

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    storage_provider: Mapped[str] = mapped_column(String(30), default="local")
    original_key: Mapped[str] = mapped_column(String(300))
    original_filename: Mapped[str | None] = mapped_column(String(255))
    mime_type: Mapped[str] = mapped_column(String(50))
    byte_size: Mapped[int] = mapped_column(BigInteger)
    width: Mapped[int] = mapped_column(Integer)
    height: Mapped[int] = mapped_column(Integer)
    checksum: Mapped[str] = mapped_column(String(64), index=True)
    credit_line: Mapped[str | None] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(20), default="ready")
    created_by_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL")
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True
    )

    created_by: Mapped["User | None"] = relationship()

    @property
    def object_key(self) -> str:
        """How articles refer to this image."""
        return f"uploads/{self.id}"

    def rendition_key(self, name: str) -> str:
        ext = "jpg" if name == "download" else "webp"
        return f"public/{self.id}/{name}.{ext}"


def media_id_from_key(object_key: str | None) -> UUID | None:
    """"uploads/<uuid>" -> UUID, or None if it isn't one of ours."""
    if not object_key or not object_key.startswith("uploads/"):
        return None
    try:
        return UUID(object_key.removeprefix("uploads/"))
    except ValueError:
        return None


def public_url(object_key: str | None, rendition: str = "article") -> str | None:
    """Path the website serves the image from (the Next.js app proxies it;
    a CDN can take over later). None for keys that aren't uploads."""
    media_id = media_id_from_key(object_key)
    if media_id is None:
        return None
    ext = "jpg" if rendition == "download" else "webp"
    return f"/media/{media_id}/{rendition}.{ext}"
