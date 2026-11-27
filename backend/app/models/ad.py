"""Advertisements: one campaign per placement on the site."""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, Boolean, CheckConstraint, DateTime, ForeignKey, String, func
from sqlalchemy import text as sql_text
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

# Must match frontend/apps/web/src/features/ads/types.ts
AD_SLOTS = (
    "header",                # homepage, above the lead story
    "sidebar",               # homepage right column, 300x250
    "sidebar-tall",          # homepage right column, 300x600
    "category-leaderboard",  # top of every category page, 728x90
    "in-feed",               # inside articles, after the 3rd paragraph
    "footer",                # above the site footer on every page
    "popup",                 # homepage pop-up, at most once a day per browser
)


def _in_list(values) -> str:
    return ", ".join(f"'{v}'" for v in values)


class Ad(Base):
    __tablename__ = "ads"
    __table_args__ = (
        CheckConstraint(f"slot IN ({_in_list(AD_SLOTS)})", name="ck_ads_slot"),
        CheckConstraint("ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at", name="ck_ads_schedule"),
        CheckConstraint("image_key IS NOT NULL OR image_url IS NOT NULL", name="ck_ads_image"),
        CheckConstraint("impressions >= 0 AND clicks >= 0", name="ck_ads_counts"),
    )

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    # One campaign per placement.
    slot: Mapped[str] = mapped_column(String(40), unique=True)
    title: Mapped[str] = mapped_column(String(150))
    # A banner from the media library ("uploads/<id>") or an https:// image address.
    image_key: Mapped[str | None] = mapped_column(String(500))
    image_url: Mapped[str | None] = mapped_column(String(1000))
    destination_url: Mapped[str] = mapped_column(String(1000))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=sql_text("true"))
    starts_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    impressions: Mapped[int] = mapped_column(BigInteger, default=0, server_default=sql_text("0"))
    clicks: Mapped[int] = mapped_column(BigInteger, default=0, server_default=sql_text("0"))
    updated_by_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL")
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    updated_by: Mapped["User | None"] = relationship()

    @property
    def banner_url(self) -> str | None:
        from app.models.media import public_url

        return public_url(self.image_key) or self.image_url
