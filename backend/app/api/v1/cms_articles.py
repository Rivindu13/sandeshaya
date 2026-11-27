"""
CMS article endpoints (signed-in staff only). The Admin sees every article;
an Editor sees only their own. All workflow rules live in services/articles.py.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, require_permission
from app.db.session import get_db
from app.models.article import Article
from app.models.article_event import ArticleEvent
from app.models.category import Category
from app.models.enums import ArticleStatus, EditorPermission
from app.models.media import MediaAsset, media_id_from_key, public_url
from app.models.user import User
from app.schemas.cms import (
    ArticleEventOut,
    ArticleIn,
    BodyPhotoOut,
    CmsArticleDetail,
    CoverPhotoOut,
    CmsArticleListItem,
    CmsStats,
    TransitionIn,
)
from app.services import articles as rules

router = APIRouter(prefix="/api/v1/cms/articles", tags=["CMS: Articles"])

can_write = require_permission(EditorPermission.ARTICLES_WRITE)


def _visible_articles(user: User):
    statement = select(Article).options(
        joinedload(Article.author), joinedload(Article.category)
    )
    if not rules.is_admin(user):
        statement = statement.where(Article.author_id == user.id)
    return statement


def _load(db: Session, article_id: UUID, user: User, *, lock: bool = False) -> Article:
    statement = select(Article).where(Article.id == article_id)
    if lock:
        statement = statement.with_for_update()
    article = db.scalar(statement)
    # Someone else's article looks the same as a missing one to an Editor.
    if article is None or not rules.can_view(article, user):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Article not found.")
    return article


def _category(db: Session, slug: str) -> Category:
    category = db.scalar(select(Category).where(Category.slug == slug, Category.is_active.is_(True)))
    if category is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "Please choose a valid category.")
    return category


def _detail(db: Session, article: Article, user: User) -> CmsArticleDetail:
    db.refresh(article)
    events = db.scalars(
        select(ArticleEvent)
        .options(joinedload(ArticleEvent.user))
        .where(ArticleEvent.article_id == article.id)
        .order_by(ArticleEvent.created_at.desc())
    ).all()
    photo = (
        BodyPhotoOut(
            object_key=article.body_photo_key,
            caption=article.body_photo_caption or "",
            alt_text=article.body_photo_alt or "",
            url=public_url(article.body_photo_key),
        )
        if article.body_photo_key
        else None
    )
    cover = (
        CoverPhotoOut(
            object_key=article.cover_image_key,
            alt_text=article.cover_image_alt or "",
            url=public_url(article.cover_image_key),
        )
        if article.cover_image_key
        else None
    )
    return CmsArticleDetail(
        id=article.id,
        title=article.title,
        slug=article.slug,
        summary=article.summary,
        content=article.content,
        category_slug=article.category.slug,
        author_id=article.author_id,
        author_name=article.credited_author.name,
        photographer_name=article.photographer_name,
        photographer_credit=article.photographer_credit,
        body_photo=photo,
        cover_photo=cover,
        status=article.status,
        rejection_reason=article.rejection_reason,
        is_lead_story=article.is_lead_story,
        published_at=article.published_at,
        created_at=article.created_at,
        updated_at=article.updated_at,
        can_edit=rules.can_edit(article, user),
        can_delete=rules.can_delete(article, user),
        can_change_slug=rules.can_change_slug(article),
        can_set_lead_story=rules.is_admin(user),
        allowed_actions=rules.allowed_actions(article, user),
        history=[
            ArticleEventOut(
                action=e.action, from_status=e.from_status, to_status=e.to_status,
                note=e.note, user_name=e.user.name if e.user else None,
                created_at=e.created_at,
            )
            for e in events
        ],
    )


def _require_uploaded_image(db: Session, object_key: str) -> None:
    """A photo reference must be an image that was really uploaded here."""
    media_id = media_id_from_key(object_key)
    asset = db.get(MediaAsset, media_id) if media_id else None
    if asset is None or asset.status != "ready":
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "That photo isn't in the media library. Please upload it again.",
        )


def _apply_fields(db: Session, article: Article, body: ArticleIn, user: User) -> None:
    article.title = body.title
    article.summary = body.summary
    article.content = body.content
    article.category_id = _category(db, body.category_slug).id
    article.photographer_name = body.photographer_name
    article.photographer_credit = body.photographer_credit
    if body.cover_photo:
        _require_uploaded_image(db, body.cover_photo.object_key)
        article.cover_image_key = body.cover_photo.object_key
        article.cover_image_alt = body.cover_photo.alt_text.strip()
    else:
        article.cover_image_key = article.cover_image_alt = None
    if body.body_photo:
        _require_uploaded_image(db, body.body_photo.object_key)
        article.body_photo_key = body.body_photo.object_key
        article.body_photo_caption = body.body_photo.caption.strip() or None
        article.body_photo_alt = body.body_photo.alt_text.strip()
    else:
        article.body_photo_key = article.body_photo_caption = article.body_photo_alt = None


@router.get("", response_model=list[CmsArticleListItem])
def list_articles(
    status_filter: ArticleStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=100, ge=1, le=500),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    statement = _visible_articles(user)
    if status_filter:
        statement = statement.where(Article.status == status_filter)
    rows = db.scalars(
        statement.order_by(Article.updated_at.desc(), Article.id.desc()).limit(limit)
    ).all()
    return [
        CmsArticleListItem(
            id=a.id, title=a.title, slug=a.slug,
            category_name=a.category.name_sinhala, author_name=a.credited_author.name,
            status=a.status, is_lead_story=a.is_lead_story,
            published_at=a.published_at, updated_at=a.updated_at,
        )
        for a in rows
    ]


@router.get("/stats", response_model=CmsStats)
def article_stats(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    statement = select(Article.status, func.count()).group_by(Article.status)
    if not rules.is_admin(user):
        statement = statement.where(Article.author_id == user.id)
    counts = dict(db.execute(statement).all())
    return CmsStats(
        total_articles=sum(counts.values()),
        published_count=counts.get(ArticleStatus.PUBLISHED, 0),
        pending_review_count=counts.get(ArticleStatus.PENDING, 0),
        drafts_count=counts.get(ArticleStatus.DRAFT, 0),
        approved_count=counts.get(ArticleStatus.APPROVED, 0),
        rejected_count=counts.get(ArticleStatus.REJECTED, 0),
        archived_count=counts.get(ArticleStatus.ARCHIVED, 0),
    )


@router.get("/{article_id}", response_model=CmsArticleDetail)
def get_article(article_id: UUID, user: User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    return _detail(db, _load(db, article_id, user), user)


@router.post("", response_model=CmsArticleDetail, status_code=status.HTTP_201_CREATED)
def create_article(body: ArticleIn, user: User = Depends(can_write),
                   db: Session = Depends(get_db)):
    article = Article(
        author_id=user.id,
        status=ArticleStatus.DRAFT,
        slug=rules.unique_slug(db, body.slug, body.title),
    )
    _apply_fields(db, article, body, user)
    db.add(article)
    db.flush()
    rules.record(db, article, user, "created", to_status=article.status)
    if body.is_lead_story and rules.is_admin(user):
        rules.set_lead_story(db, article, user, True)
    db.commit()
    return _detail(db, article, user)


@router.patch("/{article_id}", response_model=CmsArticleDetail)
def update_article(article_id: UUID, body: ArticleIn, user: User = Depends(can_write),
                   db: Session = Depends(get_db)):
    article = _load(db, article_id, user, lock=True)
    if not rules.can_edit(article, user):
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"This article is {article.status} and can't be edited now. "
            "Ask the Admin if it needs changes.",
        )

    if body.slug and body.slug != article.slug:
        if not rules.can_change_slug(article):
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                "The URL slug can't change after an article has been published, "
                "so links people shared keep working.",
            )
        article.slug = rules.unique_slug(db, body.slug, body.title, article.id)

    _apply_fields(db, article, body, user)
    rules.record(db, article, user, "edited", from_status=article.status, to_status=article.status)

    if body.is_lead_story is not None and body.is_lead_story != article.is_lead_story:
        if not rules.is_admin(user):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the Admin can choose the lead story.")
        rules.set_lead_story(db, article, user, body.is_lead_story)

    db.commit()
    return _detail(db, article, user)


@router.post("/{article_id}/transition", response_model=CmsArticleDetail)
def transition_article(article_id: UUID, body: TransitionIn,
                       user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    article = _load(db, article_id, user, lock=True)
    rules.apply_transition(db, article, user, body.action, body.reason)
    db.commit()
    return _detail(db, article, user)


@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_article(article_id: UUID, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    article = _load(db, article_id, user, lock=True)
    if not rules.can_delete(article, user):
        detail = (
            "Published articles can't be deleted; archive them instead."
            if article.published_at is not None
            else f"This article is {article.status} and can't be deleted now."
        )
        raise HTTPException(status.HTTP_409_CONFLICT, detail)
    db.delete(article)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
