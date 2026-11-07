
from datetime import datetime
from uuid import UUID
from zoneinfo import ZoneInfo

from slugify import slugify
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.article import Article


SRI_LANKA_TZ = ZoneInfo("Asia/Colombo")


def make_unique_slug(
    db: Session,
    title: str,
    timestamp: datetime,
    exclude_id: UUID | None = None,
) -> str:
    local_time = timestamp.astimezone(SRI_LANKA_TZ)

    headline = slugify(
        title,
        allow_unicode=True,
        max_length=70,
    ) or "news"

    base = f"{local_time:%y%m%d-%H%M}-{headline}"
    candidate = base
    suffix = 2

    while True:
        statement = select(Article.id).where(
            Article.slug == candidate
        )

        if exclude_id is not None:
            statement = statement.where(
                Article.id != exclude_id
            )

        if db.scalar(statement) is None:
            return candidate

        candidate = f"{base}-{suffix}"
        suffix += 1


def load_article(
    db: Session,
    article_id: UUID,
) -> Article | None:
    statement = (
        select(Article)
        .options(
            joinedload(Article.author),
            joinedload(Article.category),
        )
        .where(Article.id == article_id)
    )

    return db.scalar(statement)
