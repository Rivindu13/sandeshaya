"""Account rules shared by the login and user-management endpoints."""

from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import new_token, hash_token
from app.models.auth import PasswordToken, UserSession
from app.models.enums import MAX_EDITORS, UserRole
from app.models.user import User
from app.services.mailer import send_email


def now() -> datetime:
    return datetime.now(timezone.utc)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def find_user_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == normalize_email(email)))


def ensure_email_free(db: Session, email: str, except_user: User | None = None) -> None:
    existing = find_user_by_email(db, email)
    if existing is not None and existing is not except_user:
        raise HTTPException(status.HTTP_409_CONFLICT, "Another account already uses this email.")


def count_active_editors(db: Session) -> int:
    return db.scalar(
        select(func.count())
        .select_from(User)
        .where(User.role == UserRole.EDITOR, User.is_active.is_(True))
    )


def ensure_editor_slot_free(db: Session) -> None:
    if count_active_editors(db) >= MAX_EDITORS:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"The CMS allows up to {MAX_EDITORS} Editor accounts. "
            "Delete an Editor before adding another.",
        )


def start_session(db: Session, user: User, ip: str | None, user_agent: str | None) -> tuple[str, UserSession]:
    """Create a login session. Returns the raw token (shown once) and the row."""
    token = new_token()
    session = UserSession(
        user_id=user.id,
        token_hash=hash_token(token),
        ip_address=(ip or "")[:64] or None,
        user_agent=(user_agent or "")[:400] or None,
        expires_at=now() + timedelta(hours=get_settings().session_hours),
    )
    db.add(session)
    return token, session


def revoke_all_sessions(db: Session, user: User) -> None:
    db.execute(
        update(UserSession)
        .where(UserSession.user_id == user.id, UserSession.revoked_at.is_(None))
        .values(revoked_at=now())
    )


def send_password_link(db: Session, user: User, purpose: str) -> None:
    """Email a one-time link to set a password ("invite" or "reset").

    Any earlier unused link for this person stops working.
    """
    settings = get_settings()
    db.execute(
        update(PasswordToken)
        .where(PasswordToken.user_id == user.id, PasswordToken.consumed_at.is_(None))
        .values(consumed_at=now())
    )

    lifetime = (
        timedelta(hours=settings.account_invite_hours)
        if purpose == "invite"
        else timedelta(minutes=settings.password_reset_minutes)
    )
    token = new_token()
    db.add(
        PasswordToken(
            user_id=user.id,
            token_hash=hash_token(token),
            purpose=purpose,
            expires_at=now() + lifetime,
        )
    )

    link = f"{settings.frontend_url.rstrip('/')}/admin/reset-password?token={token}"
    if purpose == "invite":
        subject = "Your Sandeshaya CMS account"
        body = (
            f"Hello {user.name},\n\nAn account has been created for you on the Sandeshaya CMS.\n"
            f"Set your password here (link valid for {settings.account_invite_hours} hours):\n\n{link}\n"
        )
    else:
        subject = "Reset your Sandeshaya CMS password"
        body = (
            f"Hello {user.name},\n\nUse this link to choose a new password "
            f"(valid for {settings.password_reset_minutes} minutes):\n\n{link}\n\n"
            "If you didn't ask for this, you can ignore this email."
        )
    send_email(user.email, subject, body)
