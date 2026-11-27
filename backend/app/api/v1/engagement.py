"""
Reader engagement on published articles.

    POST /articles/{slug}/view       count a view (once per browser per 30 min)
    GET  /articles/{slug}/like       has this browser liked it? + total
    PUT  /articles/{slug}/like       like / unlike (one like per browser)
    GET  /articles/{slug}/comments   approved comments
    POST /articles/{slug}/comments   send a comment for moderation

    GET    /cms/comments              moderation queue   (Admin, or "comments.moderate")
    GET    /cms/comments/stats
    POST   /cms/comments/{id}/moderate  approve / reject
    DELETE /cms/comments/{id}
"""

from datetime import datetime, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy import delete, func, insert, select, update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_permission
from app.core.rate_limit import check_rate_limit, client_ip, first_time
from app.db.session import get_db
from app.models.article import Article
from app.models.audit import audit
from app.models.engagement import ArticleLike, Comment
from app.models.enums import ArticleStatus, EditorPermission
from app.models.user import User
from app.schemas.engagement import (
    CmsComment,
    CommentAccepted,
    CommentIn,
    CommentStats,
    LikeIn,
    LikeOut,
    ModerateIn,
    PublicComment,
    ViewOut,
)
from app.services.readers import ip_hash, reader_hash

public_router = APIRouter(prefix="/api/v1/articles", tags=["Public Engagement"])
cms_router = APIRouter(prefix="/api/v1/cms/comments", tags=["CMS: Comments"])

can_moderate = require_permission(EditorPermission.COMMENTS_MODERATE)

VIEW_WINDOW_SECONDS = 30 * 60
TEN_MINUTES = 10 * 60
PENDING_MESSAGE = "ඔබගේ අදහස සාර්ථකව යොමු විය. සංස්කාරක අනුමැතියෙන් පසු එය ප්‍රදර්ශනය කෙරේ."


def _published(db: Session, slug: str) -> Article:
    article = db.scalar(
        select(Article).where(Article.slug == slug, Article.status == ArticleStatus.PUBLISHED)
    )
    if article is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Article not found")
    return article


def _require_reader(request: Request) -> str:
    reader = reader_hash(request)
    if reader is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Missing reader id.")
    return reader


# --- Views -----------------------------------------------------------------

@public_router.post("/{slug}/view", response_model=ViewOut)
def record_view(slug: str, request: Request, db: Session = Depends(get_db)):
    """Count one view. Refreshing, or opening it again within 30 minutes in
    the same browser, doesn't add another."""
    article = _published(db, slug)
    check_rate_limit(f"view:ip:{client_ip(request)}", limit=120, window_seconds=60)

    who = reader_hash(request) or ip_hash(request)
    if not first_time(f"view:{who}:{article.id}", VIEW_WINDOW_SECONDS):
        return ViewOut(slug=slug, view_count=article.view_count, counted=False)

    view_count = db.scalar(
        update(Article).where(Article.id == article.id)
        .values(view_count=Article.view_count + 1).returning(Article.view_count)
    )
    db.commit()
    return ViewOut(slug=slug, view_count=view_count, counted=True)


# --- Likes -----------------------------------------------------------------

@public_router.get("/{slug}/like", response_model=LikeOut)
def like_status(slug: str, request: Request, db: Session = Depends(get_db)):
    article = _published(db, slug)
    reader = reader_hash(request)
    liked = reader is not None and db.scalar(
        select(ArticleLike.id).where(ArticleLike.article_id == article.id, ArticleLike.reader_hash == reader)
    ) is not None
    return LikeOut(liked=liked, like_count=article.like_count)


@public_router.put("/{slug}/like", response_model=LikeOut)
def set_like(slug: str, body: LikeIn, request: Request, db: Session = Depends(get_db)):
    """Like or unlike. Repeating the same choice changes nothing, so the
    count can't be pumped by clicking (or scripting) many times."""
    article = _published(db, slug)
    reader = _require_reader(request)
    check_rate_limit(f"like:ip:{client_ip(request)}", limit=60, window_seconds=60)

    # RETURNING tells us for certain whether a row was really added/removed
    # (an existing like makes the insert do nothing and return no row).
    if body.liked:
        added = db.scalar(
            pg_insert(ArticleLike)
            .values(article_id=article.id, reader_hash=reader)
            .on_conflict_do_nothing(constraint="uq_article_likes_reader")
            .returning(ArticleLike.id)
        )
        delta = 1 if added else 0
    else:
        removed = db.scalar(
            delete(ArticleLike)
            .where(ArticleLike.article_id == article.id, ArticleLike.reader_hash == reader)
            .returning(ArticleLike.id)
        )
        delta = -1 if removed else 0

    like_count = db.scalar(
        update(Article).where(Article.id == article.id)
        .values(like_count=func.greatest(Article.like_count + delta, 0))
        .returning(Article.like_count)
    )
    db.commit()
    return LikeOut(liked=body.liked, like_count=like_count)


# --- Comments (readers) --------------------------------------------------

@public_router.get("/{slug}/comments", response_model=list[PublicComment])
def approved_comments(slug: str, db: Session = Depends(get_db)):
    article = _published(db, slug)
    return db.scalars(
        select(Comment)
        .where(Comment.article_id == article.id, Comment.status == "approved")
        .order_by(Comment.created_at)
        .limit(500)
    ).all()


@public_router.post("/{slug}/comments", response_model=CommentAccepted, status_code=status.HTTP_202_ACCEPTED)
def submit_comment(slug: str, body: CommentIn, request: Request, db: Session = Depends(get_db)):
    article = _published(db, slug)
    reader = _require_reader(request)
    ip = ip_hash(request)
    check_rate_limit(f"comment:reader:{reader}", limit=3, window_seconds=TEN_MINUTES)
    check_rate_limit(f"comment:ip:{ip}", limit=10, window_seconds=TEN_MINUTES)

    # A filled-in hidden field means a bot: say thanks, keep nothing.
    if body.website:
        return CommentAccepted(message=PENDING_MESSAGE)

    since = datetime.now(timezone.utc) - timedelta(hours=1)
    duplicate = db.scalar(
        select(Comment.id).where(
            Comment.article_id == article.id, Comment.reader_hash == reader,
            Comment.content == body.content, Comment.created_at > since,
        )
    )
    if duplicate:
        raise HTTPException(status.HTTP_409_CONFLICT, "You have already sent this comment.")

    db.execute(insert(Comment).values(
        article_id=article.id, author_name=body.author_name,
        author_email=str(body.author_email).lower(), content=body.content,
        status="pending", reader_hash=reader, ip_hash=ip,
    ))
    db.commit()
    return CommentAccepted(message=PENDING_MESSAGE)


# --- Comments (moderation) -----------------------------------------------

def _cms_out(c: Comment) -> CmsComment:
    return CmsComment(
        id=c.id, author_name=c.author_name, content=c.content, created_at=c.created_at,
        author_email=c.author_email, status=c.status, article_id=c.article_id,
        article_title=c.article.title, article_slug=c.article.slug,
        moderated_by=c.moderated_by.name if c.moderated_by else None, moderated_at=c.moderated_at,
    )


@cms_router.get("", response_model=list[CmsComment])
def moderation_queue(
    status_filter: str = Query(default="pending", alias="status", pattern="^(pending|approved|rejected)$"),
    limit: int = Query(default=200, ge=1, le=500),
    user: User = Depends(can_moderate),
    db: Session = Depends(get_db),
):
    order = Comment.created_at.asc() if status_filter == "pending" else Comment.created_at.desc()
    rows = db.scalars(
        select(Comment)
        .options(joinedload(Comment.article), joinedload(Comment.moderated_by))
        .where(Comment.status == status_filter)
        .order_by(order)
        .limit(limit)
    ).all()
    return [_cms_out(c) for c in rows]


@cms_router.get("/stats", response_model=CommentStats)
def comment_stats(user: User = Depends(can_moderate), db: Session = Depends(get_db)):
    counts = dict(db.execute(select(Comment.status, func.count()).group_by(Comment.status)).all())
    return CommentStats(
        pending=counts.get("pending", 0), approved=counts.get("approved", 0),
        rejected=counts.get("rejected", 0),
    )


@cms_router.post("/{comment_id}/moderate", response_model=CmsComment)
def moderate(comment_id: UUID, body: ModerateIn, user: User = Depends(can_moderate),
             db: Session = Depends(get_db)):
    comment = db.get(Comment, comment_id)
    if comment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Comment not found.")
    previous = comment.status
    comment.status = "approved" if body.action == "approve" else "rejected"
    comment.moderated_by_id = user.id
    comment.moderated_at = datetime.now(timezone.utc)
    audit(db, user, f"comment.{body.action}", "comment", comment.id,
          article_id=str(comment.article_id), previous=previous)
    db.commit()
    db.refresh(comment)
    return _cms_out(comment)


@cms_router.delete("/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(comment_id: UUID, user: User = Depends(can_moderate), db: Session = Depends(get_db)):
    comment = db.get(Comment, comment_id)
    if comment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Comment not found.")
    audit(db, user, "comment.delete", "comment", comment.id,
          article_id=str(comment.article_id), author=comment.author_name)
    db.delete(comment)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
