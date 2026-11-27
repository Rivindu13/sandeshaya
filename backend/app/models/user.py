
from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean, CheckConstraint, DateTime,
    String, func, text
)
from sqlalchemy.dialects.postgresql import ARRAY, UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import EditorPermission, UserRole, sql_in_list


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            f"role IN ({sql_in_list(UserRole)})",
            name="ck_users_role",
        ),
        CheckConstraint(
            f"permissions <@ ARRAY[{sql_in_list(EditorPermission)}]::varchar[]",
            name="ck_users_permissions",
        ),
    )

    id: Mapped[UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )

    # Link to the external auth provider's user id (set when login is added).
    auth_id: Mapped[UUID | None] = mapped_column(
        PG_UUID(as_uuid=True),
        unique=True,
        nullable=True,
    )

    name: Mapped[str] = mapped_column(String(150))

    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True
    )

    phone: Mapped[str | None] = mapped_column(String(30))

    # Name printed on articles, e.g. "කසුන් පෙරේරා (දේශපාලන වාර්තාකරු)".
    byline: Mapped[str] = mapped_column(String(150))

    role: Mapped[str] = mapped_column(
        String(20),
        default=UserRole.EDITOR,
        server_default=UserRole.EDITOR.value,
    )

    # Editor permissions switched on by the Admin. Empty for the Admin,
    # who always has every permission.
    permissions: Mapped[list[str]] = mapped_column(
        ARRAY(String(50)),
        default=list,
        server_default=text("'{}'"),
    )

    # Argon2 hash; empty until the person sets a password from their
    # invite or reset link.
    password_hash: Mapped[str | None] = mapped_column(String(255))

    password_changed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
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

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

    @property
    def has_password(self) -> bool:
        return bool(self.password_hash)

    articles: Mapped[list["Article"]] = relationship(
        back_populates="author",
        foreign_keys="Article.author_id",
    )
