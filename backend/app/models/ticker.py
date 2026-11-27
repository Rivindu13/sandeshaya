"""Breaking-news ticker alerts shown across the top of the public site."""

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, String, func
from sqlalchemy import text as sql_text  # "text" is also a column name below
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

# 0 = Normal, 1 = High, 2 = Urgent. Higher shows first.
PRIORITY_LEVELS = (0, 1, 2)


class TickerItem(Base):
    __tablename__ = "ticker_items"

    __table_args__ = (
        CheckConstraint("priority IN (0, 1, 2)", name="ck_ticker_items_priority"),
        CheckConstraint("char_length(text) BETWEEN 5 AND 280", name="ck_ticker_items_text"),
        # The public query: active, unexpired, highest priority first.
        Index("ix_ticker_items_live", "is_active", "priority", "created_at"),
    )

    id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
    text: Mapped[str] = mapped_column(String(280))
    # "/article/<slug>" on this site, or an https:// address.
    link_url: Mapped[str | None] = mapped_column(String(500))
    priority: Mapped[int] = mapped_column(Integer, default=0, server_default=sql_text("0"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=sql_text("true"))
    # When it stops showing by itself. Empty = until someone pauses or removes it.
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_by_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL")
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    created_by: Mapped["User | None"] = relationship()
