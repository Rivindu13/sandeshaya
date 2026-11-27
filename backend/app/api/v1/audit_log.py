"""
Admin only: one timeline of who did what in the CMS.

Merges the general audit log (logins, users, media, ticker, comments, ads)
with article workflow history (created, edited, submitted, approved,
published, archived, lead story). Newest first; page back with `before`.
"""

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.article_event import ArticleEvent
from app.models.audit import AuditEvent
from app.schemas.news import ApiModel

router = APIRouter(prefix="/api/v1/admin/audit", tags=["Admin: Activity Log"],
                   dependencies=[Depends(require_admin)])

Area = Literal["article", "auth", "user", "media", "ticker", "comment", "ad"]


class ActivityEntry(ApiModel):
    id: UUID
    at: datetime
    area: str
    action: str
    user_name: str | None
    entity_id: str | None
    # e.g. the article title, the ticker text, the user's email
    subject: str | None
    details: dict[str, Any]


def _subject(event: AuditEvent) -> str | None:
    d = event.details or {}
    return d.get("title") or d.get("text") or d.get("email") or d.get("filename") or d.get("slot")


@router.get("", response_model=list[ActivityEntry])
def activity(
    area: Area | None = None,
    before: datetime | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    entries: list[ActivityEntry] = []

    if area in (None, "article"):
        q = (select(ArticleEvent)
             .options(joinedload(ArticleEvent.user), joinedload(ArticleEvent.article))
             .order_by(ArticleEvent.created_at.desc()).limit(limit))
        if before:
            q = q.where(ArticleEvent.created_at < before)
        for e in db.scalars(q).unique():
            details = {k: v for k, v in {"from": e.from_status, "to": e.to_status, "note": e.note}.items() if v}
            entries.append(ActivityEntry(
                id=e.id, at=e.created_at, area="article", action=f"article.{e.action}",
                user_name=e.user.name if e.user else None, entity_id=str(e.article_id),
                subject=e.article.title if e.article else None, details=details,
            ))

    if area != "article":
        q = (select(AuditEvent).options(joinedload(AuditEvent.user))
             .order_by(AuditEvent.created_at.desc()).limit(limit))
        if area:
            q = q.where(AuditEvent.action.startswith(f"{area}."))
        if before:
            q = q.where(AuditEvent.created_at < before)
        for e in db.scalars(q):
            entries.append(ActivityEntry(
                id=e.id, at=e.created_at, area=e.action.split(".")[0], action=e.action,
                user_name=e.user.name if e.user else None, entity_id=e.entity_id,
                subject=_subject(e), details=e.details or {},
            ))

    entries.sort(key=lambda x: x.at, reverse=True)
    return entries[:limit]
