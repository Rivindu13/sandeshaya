"""
Who is calling? Dependencies that read the session token and check access.

The Next.js server sends the staff member's token as
``Authorization: Bearer <token>``; browsers never talk to this API directly.
"""

from collections.abc import Callable
from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.security import hash_token
from app.db.session import get_db
from app.models.auth import UserSession
from app.models.enums import EditorPermission, UserRole
from app.models.user import User


def _unauthorized() -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please sign in.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_session(request: Request, db: Session = Depends(get_db)) -> UserSession:
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise _unauthorized()

    session = db.scalar(
        select(UserSession)
        .options(joinedload(UserSession.user))
        .where(UserSession.token_hash == hash_token(token))
    )
    now = datetime.now(timezone.utc)
    if (
        session is None
        or session.revoked_at is not None
        or session.expires_at <= now
        or not session.user.is_active
    ):
        raise _unauthorized()
    return session


def get_current_user(session: UserSession = Depends(get_current_session)) -> User:
    return session.user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != UserRole.ADMIN:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the Admin can do this.")
    return user


def require_permission(permission: EditorPermission) -> Callable[..., User]:
    """The Admin, or an Editor the Admin has given this permission."""

    def dependency(user: User = Depends(get_current_user)) -> User:
        if user.role != UserRole.ADMIN and permission.value not in user.permissions:
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                "Your account does not have permission to do this.",
            )
        return user

    return dependency
