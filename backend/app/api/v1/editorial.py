
from datetime import datetime, timezone
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.security import require_staff
from app.db.session import get_db
from app.models.article import Article
from app.models.category import Category
from app.models.user import User
from app.schemas.editorial import (
    ArticleCreate,
    ArticleUpdate,
    StaffArticleOut,
)
from app.services.articles import (
    load_article,
    make_unique_slug,
)


router = APIRouter(
    prefix="/api/v1/editorial/articles",
    tags=["Editorial Articles"],
)


def get_accessible_article(
    db: Session,
    article_id: UUID,
    user: User,
) -> Article:
    article = load_article(db, article_id)

    if article is None:
        raise HTTPException(
            status_code=404,
            detail="Article not found",
        )

    if (
        user.role != "ADMIN"
        and article.author_id != user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this article",
        )

    return article


@router.post(
    "",
    response_model=StaffArticleOut,
    status_code=status.HTTP_201_CREATED,
)
def create_draft(
    payload: ArticleCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    category = db.get(Category, payload.category_id)

    if category is None:
        raise HTTPException(
            status_code=422,
            detail="Invalid category_id",
        )

    now = datetime.now(timezone.utc)

    article = Article(
        **payload.model_dump(),
        author_id=user.id,
        status="DRAFT",
        slug=make_unique_slug(
            db, payload.title, now
        ),
    )

    db.add(article)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Article slug conflict. Please retry.",
        )

    return load_article(db, article.id)


@router.get(
    "",
    response_model=list[StaffArticleOut],
)
def list_editorial_articles(
    article_status: str | None = Query(
        default=None,
        pattern="^(DRAFT|PUBLISHED|ARCHIVED)$",
    ),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    statement = (
        select(Article)
        .options(
            joinedload(Article.author),
            joinedload(Article.category),
        )
    )

    if user.role == "EDITOR":
        statement = statement.where(
            Article.author_id == user.id
        )

    if article_status:
        statement = statement.where(
            Article.status == article_status
        )

    statement = (
        statement
        .order_by(Article.created_at.desc())
        .offset(offset)
        .limit(limit)
    )

    return db.scalars(statement).all()


@router.get(
    "/{article_id}",
    response_model=StaffArticleOut,
)
def get_editorial_article(
    article_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    return get_accessible_article(
        db, article_id, user
    )


@router.patch(
    "/{article_id}",
    response_model=StaffArticleOut,
)
def update_article(
    article_id: UUID,
    payload: ArticleUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    article = get_accessible_article(
        db, article_id, user
    )

    if article.status == "ARCHIVED":
        raise HTTPException(
            status_code=409,
            detail="Archived articles cannot be edited",
        )

    changes = payload.model_dump(exclude_unset=True)

    for field in ("title", "content", "category_id"):
        if field in changes and changes[field] is None:
            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null",
            )

    if "category_id" in changes:
        if db.get(Category, changes["category_id"]) is None:
            raise HTTPException(
                status_code=422,
                detail="Invalid category_id",
            )

    for field, value in changes.items():
        setattr(article, field, value)

    db.commit()

    return load_article(db, article.id)


@router.post(
    "/{article_id}/publish",
    response_model=StaffArticleOut,
)
def publish_article(
    article_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    article = get_accessible_article(
        db, article_id, user
    )

    if article.status != "DRAFT":
        raise HTTPException(
            status_code=409,
            detail="Only draft articles can be published",
        )

    now = datetime.now(timezone.utc)

    article.slug = make_unique_slug(
        db,
        article.title,
        now,
        exclude_id=article.id,
    )

    article.status = "PUBLISHED"
    article.published_at = now

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Article slug conflict. Please retry.",
        )

    return load_article(db, article.id)
