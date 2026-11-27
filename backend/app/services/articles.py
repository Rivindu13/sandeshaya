"""
Editorial workflow rules, in one place.

    draft ──submit──▶ pending ──approve──▶ approved ──publish──▶ published ──archive──▶ archived
      ▲                 │  ▲                  │                      ▲                     │
      └── (Editor edits)│  └─────reject───────┘                      └──────publish────────┘
          rejected ◀────┘

- Editors work on their OWN articles, and only while draft or rejected.
  With the "submit" permission they send them to the Admin for review.
- Only the Admin approves, rejects (with a reason), publishes, archives and
  chooses the lead story. The Admin may also publish a draft directly.
- Once an article has been published its URL (slug) never changes, so
  links people shared keep working. It can then be archived, not deleted.
"""

import re
import secrets
import unicodedata

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.models.article import Article
from app.models.article_event import ArticleEvent
from app.models.enums import ArticleStatus, EditorPermission, UserRole
from app.models.user import User
from app.services.accounts import now

S = ArticleStatus
EDITABLE_BY_AUTHOR = {S.DRAFT, S.REJECTED}


def is_admin(user: User) -> bool:
    return user.role == UserRole.ADMIN


def has_perm(user: User, permission: EditorPermission) -> bool:
    return is_admin(user) or permission.value in user.permissions


def can_view(article: Article, user: User) -> bool:
    return is_admin(user) or article.author_id == user.id


def can_edit(article: Article, user: User) -> bool:
    if is_admin(user):
        return True
    return (
        article.author_id == user.id
        and has_perm(user, EditorPermission.ARTICLES_WRITE)
        and article.status in EDITABLE_BY_AUTHOR
    )


def can_delete(article: Article, user: User) -> bool:
    if article.published_at is not None:
        return False  # archive instead, so the public URL history is kept
    if is_admin(user):
        return True
    return article.author_id == user.id and article.status in EDITABLE_BY_AUTHOR


def can_change_slug(article: Article) -> bool:
    return article.published_at is None


def allowed_actions(article: Article, user: User) -> list[str]:
    st = article.status
    actions: list[str] = []

    if is_admin(user):
        if st == S.PENDING:
            actions += ["approve", "reject"]
        if st == S.APPROVED:
            actions.append("reject")
        if st in (S.DRAFT, S.REJECTED, S.PENDING, S.APPROVED, S.ARCHIVED):
            actions.append("publish")
        if st == S.PUBLISHED:
            actions.append("archive")
    elif (
        article.author_id == user.id
        and st in EDITABLE_BY_AUTHOR
        and has_perm(user, EditorPermission.ARTICLES_SUBMIT)
    ):
        actions.append("submit")

    return actions


NEXT_STATUS = {
    "submit": S.PENDING,
    "approve": S.APPROVED,
    "reject": S.REJECTED,
    "publish": S.PUBLISHED,
    "archive": S.ARCHIVED,
}


def record(db: Session, article: Article, user: User, action: str, *,
           from_status: str | None = None, to_status: str | None = None,
           note: str | None = None) -> None:
    db.add(ArticleEvent(
        article_id=article.id, user_id=user.id, action=action,
        from_status=from_status, to_status=to_status, note=note,
    ))


def apply_transition(db: Session, article: Article, user: User, action: str,
                     reason: str | None) -> None:
    if action not in allowed_actions(article, user):
        # 403 = this account may never do it; 409 = not possible in this status.
        if not is_admin(user) and action != "submit":
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Only the Admin can approve, reject, publish or archive articles.",
            )
        if action == "submit" and not is_admin(user) and not has_perm(
            user, EditorPermission.ARTICLES_SUBMIT
        ):
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Your account does not have permission to submit articles for review.",
            )
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"You can't {action} an article that is {article.status}.",
        )

    reason = (reason or "").strip() or None
    if action == "reject" and (reason is None or len(reason) < 3):
        raise HTTPException(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "Please give the Editor a reason for sending the article back.",
        )

    previous = article.status
    article.status = NEXT_STATUS[action]

    if action == "submit":
        article.rejection_reason = None
    elif action == "reject":
        article.rejection_reason = reason
        article.reviewed_by_id = user.id
    elif action in ("approve", "publish"):
        article.reviewed_by_id = user.id
        article.rejection_reason = None
        if action == "publish" and article.published_at is None:
            article.published_at = now()
    elif action == "archive" and article.is_lead_story:
        article.is_lead_story = False
        record(db, article, user, "lead_cleared", note="Archived")

    record(db, article, user, action, from_status=previous, to_status=article.status, note=reason)


def set_lead_story(db: Session, article: Article, user: User, value: bool) -> None:
    """Admin only. Making one article the lead clears the previous lead."""
    if value == article.is_lead_story:
        return
    if value:
        previous = db.scalars(
            select(Article).where(Article.is_lead_story.is_(True), Article.id != article.id)
        ).all()
        db.execute(
            update(Article).where(Article.is_lead_story.is_(True)).values(is_lead_story=False)
        )
        db.flush()
        for old in previous:
            record(db, old, user, "lead_cleared", note="Another article became the lead story")
        article.is_lead_story = True
        record(db, article, user, "lead_set")
    else:
        article.is_lead_story = False
        record(db, article, user, "lead_cleared")


def slugify(title: str) -> str:
    """ASCII slug from a title. Sinhala-only titles give "", so callers fall
    back to a random one."""
    text = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text[:80].strip("-")


def unique_slug(db: Session, wanted: str | None, title: str, article_id=None) -> str:
    base = wanted or slugify(title) or f"article-{secrets.token_hex(4)}"
    taken = db.scalar(
        select(Article.id).where(Article.slug == base, Article.id != article_id)
        if article_id else select(Article.id).where(Article.slug == base)
    )
    if taken is None:
        return base
    if wanted:
        raise HTTPException(status.HTTP_409_CONFLICT, "Another article already uses this URL slug.")
    return f"{base[:230]}-{secrets.token_hex(3)}"
