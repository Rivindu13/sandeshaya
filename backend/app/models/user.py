
from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean, CheckConstraint, DateTime,
    String, func, text
)
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('ADMIN', 'EDITOR')",
            name="ck_users_role"
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    auth_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        unique=True,
        nullable=True,
    )

    name: Mapped[str] = mapped_column(String(150))

    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True
    )

    byline: Mapped[str] = mapped_column(String(150))

    role: Mapped[str] = mapped_column(
        String(20),
        default="EDITOR",
        server_default="EDITOR",
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=text("true"),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    articles: Mapped[list["Article"]] = relationship(
        back_populates="author"
    )

    password_hash: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )
