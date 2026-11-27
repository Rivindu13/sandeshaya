"""
Admin only: manage Editor accounts (one Admin, up to MAX_EDITORS Editors).

New Editors get an emailed invite link to set their own password; the Admin
never sees or chooses it.
"""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import exists, select
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.db.session import get_db
from app.models.article import Article
from app.models.audit import audit
from app.models.enums import ALL_EDITOR_PERMISSIONS, UserRole
from app.models.user import User
from app.schemas.auth import CreateEditorIn, StaffUserOut, UpdateEditorIn
from app.services.accounts import (
    ensure_editor_slot_free,
    ensure_email_free,
    find_user_by_email,
    normalize_email,
    revoke_all_sessions,
    send_password_link,
)

router = APIRouter(
    prefix="/api/v1/admin/users",
    tags=["Admin: Users"],
    dependencies=[Depends(require_admin)],
)


def _clean_permissions(permissions) -> list[str]:
    """Known permissions only, once each, in a stable order."""
    chosen = {str(p) for p in permissions}
    return [p.value for p in ALL_EDITOR_PERMISSIONS if p.value in chosen]


def _get_editor(db: Session, user_id: UUID) -> User:
    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This account no longer exists.")
    if user.role != UserRole.EDITOR:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only Editor accounts can be changed here.")
    return user


@router.get("", response_model=list[StaffUserOut])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(
        select(User)
        .where(User.is_active.is_(True))
        .order_by(User.role, User.created_at, User.email)
    ).all()


@router.post("", response_model=StaffUserOut, status_code=status.HTTP_201_CREATED)
def create_editor(body: CreateEditorIn, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    ensure_editor_slot_free(db)
    email = normalize_email(body.email)
    existing = find_user_by_email(db, email)

    if existing is not None and existing.is_active:
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")

    if existing is not None:
        if existing.role != UserRole.EDITOR:
            raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists.")
        # A previously removed Editor coming back: reuse the row so their
        # old articles stay linked, but they must set a fresh password.
        user = existing
        user.is_active = True
        user.password_hash = None
    else:
        user = User(email=email, role=UserRole.EDITOR)
        db.add(user)

    user.name = body.name
    user.byline = body.name
    user.permissions = _clean_permissions(body.permissions)
    db.flush()

    send_password_link(db, user, "invite")
    audit(db, admin, "user.create", "user", user.id, email=user.email, permissions=user.permissions)
    db.commit()
    return user


@router.patch("/{user_id}", response_model=StaffUserOut)
def update_editor(user_id: UUID, body: UpdateEditorIn, db: Session = Depends(get_db),
                  admin: User = Depends(require_admin)):
    """Save name, email and permissions together: all or nothing."""
    user = _get_editor(db, user_id)
    ensure_email_free(db, body.email, except_user=user)

    before = {"name": user.name, "email": user.email, "permissions": list(user.permissions)}
    if user.byline == user.name:
        user.byline = body.name
    user.name = body.name
    user.email = normalize_email(body.email)
    user.permissions = _clean_permissions(body.permissions)
    after = {"name": user.name, "email": user.email, "permissions": user.permissions}
    changed = {k: {"from": before[k], "to": after[k]} for k in after if before[k] != after[k]}
    if changed:
        audit(db, admin, "user.update", "user", user.id, email=user.email, changes=changed)
    db.commit()
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_editor(user_id: UUID, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    """Remove an Editor. If they wrote articles, the account is deactivated
    instead (so their bylines stay), which also frees their Editor slot."""
    user = _get_editor(db, user_id)

    has_articles = db.scalar(select(exists().where(Article.author_id == user.id)))
    audit(db, admin, "user.deactivate" if has_articles else "user.delete", "user", user.id,
          email=user.email, name=user.name)
    if has_articles:
        user.is_active = False
        user.password_hash = None
        revoke_all_sessions(db, user)
    else:
        db.delete(user)

    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
