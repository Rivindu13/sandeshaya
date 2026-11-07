
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models.article import Article
from app.models.user import User
from app.schemas.auth import StaffOut
from app.schemas.editorial import (
    PlacementUpdate,
    StaffArticleOut,
)
from app.services.articles import load_article


router = APIRouter(
    prefix="/api/v1/admin",
    tags=["Administration"],
)


@router.get("/me", response_model=StaffOut)
def get_admin_profile(
    admin: User = Depends(require_admin),
):
    return admin


@router.patch(
    "/articles/{article_id}/placement",
    response_model=StaffArticleOut,
)
def update_article_placement(
    article_id: UUID,
    payload: PlacementUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    article = load_article(db, article_id)

    if article is None:
        raise HTTPException(
            status_code=404,
            detail="Article not found",
        )

    if article.status != "PUBLISHED":
        raise HTTPException(
            status_code=409,
            detail="Publish the article first",
        )

    if (
        payload.is_featured is None
        and payload.is_breaking is None
    ):
        raise HTTPException(
            status_code=422,
            detail="Provide a placement field",
        )

    if payload.is_featured is not None:
        if payload.is_featured:
            db.execute(
                update(Article)
                .where(Article.is_featured.is_(True))
                .values(is_featured=False)
            )

        article.is_featured = payload.is_featured

    if payload.is_breaking is not None:
        article.is_breaking = payload.is_breaking

    db.commit()

    return load_article(db, article.id)
