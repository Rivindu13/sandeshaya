
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db.session import get_db
from app.models.article import Article
from app.models.category import Category
from app.schemas.news import (
    ArticleDetail,
    ArticleSummary,
    CategoryOut,
)

router = APIRouter(
    prefix="/api/v1",
    tags=["Public News"],
)


@router.get(
    "/categories",
    response_model=list[CategoryOut],
)
def get_categories(db: Session = Depends(get_db)):
    statement = select(Category).order_by(Category.name)

    return db.scalars(statement).all()


@router.get(
    "/articles",
    response_model=list[ArticleSummary],
)
def get_articles(
    category: str | None = None,
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    statement = (
        select(Article)
        .options(
            joinedload(Article.author),
            joinedload(Article.category),
        )
        .where(Article.status == "PUBLISHED")
        .where(Article.published_at.is_not(None))
    )

    if category:
        statement = (
            statement.join(Article.category)
            .where(Category.slug == category)
        )

    statement = (
        statement
        .order_by(
            Article.published_at.desc(),
            Article.id.desc(),
        )
        .offset(offset)
        .limit(limit)
    )

    return db.scalars(statement).all()


@router.get(
    "/articles/{slug}",
    response_model=ArticleDetail,
)
def get_article(
    slug: str,
    db: Session = Depends(get_db),
):
    statement = (
        select(Article)
        .options(
            joinedload(Article.author),
            joinedload(Article.category),
        )
        .where(
            Article.slug == slug,
            Article.status == "PUBLISHED",
            Article.published_at.is_not(None),
        )
    )

    article = db.scalar(statement)

    if article is None:
        raise HTTPException(
            status_code=404,
            detail="Article not found",
        )

    return article
