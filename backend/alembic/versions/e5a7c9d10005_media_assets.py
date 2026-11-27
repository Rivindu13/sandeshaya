"""media assets and article cover photo description

Revision ID: e5a7c9d10005
Revises: d4f6b8c00004
Create Date: 2026-11-20 00:00:04.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e5a7c9d10005"
down_revision: Union[str, Sequence[str], None] = "d4f6b8c00004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "media_assets",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("storage_provider", sa.String(length=30), nullable=False),
        sa.Column("original_key", sa.String(length=300), nullable=False),
        sa.Column("original_filename", sa.String(length=255), nullable=True),
        sa.Column("mime_type", sa.String(length=50), nullable=False),
        sa.Column("byte_size", sa.BigInteger(), nullable=False),
        sa.Column("width", sa.Integer(), nullable=False),
        sa.Column("height", sa.Integer(), nullable=False),
        sa.Column("checksum", sa.String(length=64), nullable=False),
        sa.Column("credit_line", sa.String(length=255), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("created_by_id", sa.UUID(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("status IN ('ready', 'failed')", name="ck_media_assets_status"),
        sa.CheckConstraint("byte_size > 0", name="ck_media_assets_byte_size"),
        sa.ForeignKeyConstraint(["created_by_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_media_assets_checksum"), "media_assets", ["checksum"], unique=False)
    op.create_index(op.f("ix_media_assets_created_at"), "media_assets", ["created_at"], unique=False)
    op.add_column("articles", sa.Column("cover_image_alt", sa.String(length=300), nullable=True))


def downgrade() -> None:
    op.drop_column("articles", "cover_image_alt")
    op.drop_index(op.f("ix_media_assets_created_at"), table_name="media_assets")
    op.drop_index(op.f("ix_media_assets_checksum"), table_name="media_assets")
    op.drop_table("media_assets")
