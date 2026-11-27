
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import Select, or_, select
from sqlalchemy.orm import Session, joinedload

from app.db.session import get_db
from app.models.article import Article
from app.models.category import Category
from app.models.enums import ArticleStatus
from app.schemas.news import (
    ArticleDetail,
    ArticleSummary,
    CategoryOut,
)

router = APIRouter(
    prefix="/api/v1",
    tags=["Public News"],
)


def _published_articles() -> Select[tuple[Article]]:
    """Articles readers may see, with author and category loaded."""
    return (
        select(Article)
        .options(
            joinedload(Article.author),
            joinedload(Article.category),
        )
        .where(Article.status == ArticleStatus.PUBLISHED)
        .where(Article.published_at.is_not(None))
    )


@router.get(
    "/categories",
    response_model=list[CategoryOut],
)
def get_categories(db: Session = Depends(get_db)):
    statement = (
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.sort_order, Category.name)
    )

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
    statement = _published_articles()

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
    "/articles/lead",
    response_model=ArticleSummary,
)
def get_lead_article(db: Session = Depends(get_db)):
    """The homepage lead story, or the newest article if none is chosen."""
    article = db.scalar(
        _published_articles().where(Article.is_lead_story.is_(True))
    ) or db.scalar(
        _published_articles()
        .order_by(Article.published_at.desc(), Article.id.desc())
        .limit(1)
    )

    if article is None:
        raise HTTPException(status_code=404, detail="No published articles")

    return article


@router.get(
    "/articles/most-read",
    response_model=list[ArticleSummary],
)
def get_most_read_articles(
    limit: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    statement = (
        _published_articles()
        .order_by(
            Article.view_count.desc(),
            Article.published_at.desc(),
        )
        .limit(limit)
    )

    return db.scalars(statement).all()


@router.get(
    "/articles/search",
    response_model=list[ArticleSummary],
)
def search_articles(
    q: str = Query(min_length=1, max_length=100),
    limit: int = Query(default=20, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """Case-insensitive match on title, summary or category name."""
    term = q.strip()
    if not term:
        return []

    statement = (
        _published_articles()
        .join(Article.category)
        .where(
            or_(
                Article.title.icontains(term, autoescape=True),
                Article.summary.icontains(term, autoescape=True),
                Category.name.icontains(term, autoescape=True),
                Category.name_sinhala.icontains(term, autoescape=True),
            )
        )
        .order_by(Article.published_at.desc(), Article.id.desc())
        .limit(limit)
    )

    return db.scalars(statement).all()


# Views, likes and comments: see api/v1/engagement.py.


@router.get(
    "/articles/{slug}",
    response_model=ArticleDetail,
)
def get_article(
    slug: str,
    db: Session = Depends(get_db),
):
    article = db.scalar(
        _published_articles().where(Article.slug == slug)
    )

    if article is None:
        raise HTTPException(
            status_code=404,
            detail="Article not found",
        )

    return article
