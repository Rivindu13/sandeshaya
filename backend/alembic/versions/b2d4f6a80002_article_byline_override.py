"""article byline override

Lets an article credit a reporter who has no CMS account. When empty, the
author account's byline is shown.

Revision ID: b2d4f6a80002
Revises: a1c3e5f70001
Create Date: 2026-11-20 00:00:01.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b2d4f6a80002"
down_revision: Union[str, Sequence[str], None] = "a1c3e5f70001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("articles", sa.Column("byline", sa.String(length=150), nullable=True))


def downgrade() -> None:
    op.drop_column("articles", "byline")
