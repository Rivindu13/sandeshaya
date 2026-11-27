"""article workflow: body photo fields and article history

Revision ID: d4f6b8c00004
Revises: c3e5a7b90003
Create Date: 2026-11-20 00:00:03.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "d4f6b8c00004"
down_revision: Union[str, Sequence[str], None] = "c3e5a7b90003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("articles", sa.Column("body_photo_key", sa.String(length=500), nullable=True))
    op.add_column("articles", sa.Column("body_photo_caption", sa.String(length=300), nullable=True))
    op.add_column("articles", sa.Column("body_photo_alt", sa.String(length=300), nullable=True))

    op.create_table(
        "article_events",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("article_id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=True),
        sa.Column("action", sa.String(length=30), nullable=False),
        sa.Column("from_status", sa.String(length=20), nullable=True),
        sa.Column("to_status", sa.String(length=20), nullable=True),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["article_id"], ["articles.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_article_events_article_id"), "article_events", ["article_id"], unique=False)
    op.create_index(op.f("ix_article_events_created_at"), "article_events", ["created_at"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_article_events_created_at"), table_name="article_events")
    op.drop_index(op.f("ix_article_events_article_id"), table_name="article_events")
    op.drop_table("article_events")
    op.drop_column("articles", "body_photo_alt")
    op.drop_column("articles", "body_photo_caption")
    op.drop_column("articles", "body_photo_key")
