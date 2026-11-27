"""reader likes and comments; "comments.moderate" permission

Revision ID: a7c9e1f30007
Revises: f6b8d0e20006
Create Date: 2026-11-20 00:00:06.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a7c9e1f30007"
down_revision: Union[str, Sequence[str], None] = "f6b8d0e20006"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

OLD = "'articles.write', 'articles.submit', 'media.upload', 'ticker.manage', 'ads.manage'"
NEW = OLD + ", 'comments.moderate'"


def upgrade() -> None:
    op.drop_constraint("ck_users_permissions", "users", type_="check")
    op.create_check_constraint("ck_users_permissions", "users", f"permissions <@ ARRAY[{NEW}]::varchar[]")

    op.create_table(
        "article_likes",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("article_id", sa.UUID(), nullable=False),
        sa.Column("reader_hash", sa.String(length=64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["article_id"], ["articles.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("article_id", "reader_hash", name="uq_article_likes_reader"),
    )
    op.create_index(op.f("ix_article_likes_article_id"), "article_likes", ["article_id"], unique=False)

    op.create_table(
        "comments",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("article_id", sa.UUID(), nullable=False),
        sa.Column("author_name", sa.String(length=80), nullable=False),
        sa.Column("author_email", sa.String(length=255), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("reader_hash", sa.String(length=64), nullable=True),
        sa.Column("ip_hash", sa.String(length=64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("moderated_by_id", sa.UUID(), nullable=True),
        sa.Column("moderated_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("status IN ('pending', 'approved', 'rejected')", name="ck_comments_status"),
        sa.ForeignKeyConstraint(["article_id"], ["articles.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["moderated_by_id"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_comments_article_status", "comments", ["article_id", "status", "created_at"], unique=False)
    op.create_index("ix_comments_status_created", "comments", ["status", "created_at"], unique=False)
    op.create_index(op.f("ix_comments_reader_hash"), "comments", ["reader_hash"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_comments_reader_hash"), table_name="comments")
    op.drop_index("ix_comments_status_created", table_name="comments")
    op.drop_index("ix_comments_article_status", table_name="comments")
    op.drop_table("comments")
    op.drop_index(op.f("ix_article_likes_article_id"), table_name="article_likes")
    op.drop_table("article_likes")
    op.execute("UPDATE users SET permissions = array_remove(permissions, 'comments.moderate')")
    op.drop_constraint("ck_users_permissions", "users", type_="check")
    op.create_check_constraint("ck_users_permissions", "users", f"permissions <@ ARRAY[{OLD}]::varchar[]")
