"""advertisements (one campaign per placement)

Revision ID: b8d0f2a40008
Revises: a7c9e1f30007
Create Date: 2026-11-20 00:00:07.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b8d0f2a40008"
down_revision: Union[str, Sequence[str], None] = "a7c9e1f30007"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SLOTS = "'header', 'sidebar', 'sidebar-tall', 'category-leaderboard', 'in-feed', 'footer', 'popup'"


def upgrade() -> None:
    op.create_table(
        "ads",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("slot", sa.String(length=40), nullable=False),
        sa.Column("title", sa.String(length=150), nullable=False),
        sa.Column("image_key", sa.String(length=500), nullable=True),
        sa.Column("image_url", sa.String(length=1000), nullable=True),
        sa.Column("destination_url", sa.String(length=1000), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("impressions", sa.BigInteger(), server_default=sa.text("0"), nullable=False),
        sa.Column("clicks", sa.BigInteger(), server_default=sa.text("0"), nullable=False),
        sa.Column("updated_by_id", sa.UUID(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint(f"slot IN ({SLOTS})", name="ck_ads_slot"),
        sa.CheckConstraint("ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at", name="ck_ads_schedule"),
        sa.CheckConstraint("image_key IS NOT NULL OR image_url IS NOT NULL", name="ck_ads_image"),
        sa.CheckConstraint("impressions >= 0 AND clicks >= 0", name="ck_ads_counts"),
        sa.ForeignKeyConstraint(["updated_by_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slot"),
    )


def downgrade() -> None:
    op.drop_table("ads")
