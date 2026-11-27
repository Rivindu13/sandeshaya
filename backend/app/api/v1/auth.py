"""
Staff login: password, then a 6-digit code sent by email.

    POST /auth/login            email + password  -> code is emailed
    POST /auth/verify           code              -> session token
    GET  /auth/me               current account
    PATCH /auth/me              Admin edits own name/email
    POST /auth/logout           end this session
    POST /auth/password/forgot  email a reset link
    POST /auth/password/reset   set a new password from an invite/reset link
"""

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.api.deps import get_current_session, get_current_user, require_admin
from app.core.config import get_settings
from app.core.rate_limit import check_rate_limit, client_ip
from app.core.security import (
    codes_match,
    hash_login_code,
    hash_password,
    hash_token,
    mask_email,
    new_login_code,
    verify_password,
)
from app.db.session import get_db
from app.models.audit import audit
from app.models.auth import LoginChallenge, PasswordToken, UserSession
from app.models.user import User
from app.schemas.auth import (
    AccountDetailsIn,
    ForgotPasswordIn,
    LoginChallengeOut,
    LoginIn,
    ResetPasswordIn,
    SessionOut,
    StaffUserOut,
    VerifyCodeIn,
)
from app.services.accounts import (
    ensure_email_free,
    find_user_by_email,
    normalize_email,
    now,
    revoke_all_sessions,
    send_password_link,
    start_session,
)
from app.services.mailer import send_email

router = APIRouter(prefix="/api/v1/auth", tags=["Staff Login"])

WRONG_LOGIN = "Incorrect email or password."
BAD_CODE = "That code is wrong or has expired. Please sign in again."
BAD_LINK = "This link is invalid or has expired. Please ask for a new one."
FIFTEEN_MINUTES = 15 * 60


@router.post("/login", response_model=LoginChallengeOut)
def login(body: LoginIn, request: Request, db: Session = Depends(get_db)):
    email = normalize_email(body.email)
    check_rate_limit(f"login:ip:{client_ip(request)}", limit=20, window_seconds=FIFTEEN_MINUTES)
    check_rate_limit(f"login:email:{email}", limit=5, window_seconds=FIFTEEN_MINUTES)

    user = find_user_by_email(db, email)
    password_ok = verify_password(body.password, user.password_hash if user else None)
    if user is None or not user.is_active or not password_ok:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, WRONG_LOGIN)

    settings = get_settings()
    # Only the newest code works.
    db.execute(
        update(LoginChallenge)
        .where(LoginChallenge.user_id == user.id, LoginChallenge.consumed_at.is_(None))
        .values(consumed_at=now())
    )
    challenge = LoginChallenge(
        user_id=user.id,
        code_hash="pending",
        expires_at=now() + timedelta(minutes=settings.login_code_minutes),
    )
    db.add(challenge)
    db.flush()  # assigns challenge.id, which is part of the code's HMAC

    code = new_login_code()
    challenge.code_hash = hash_login_code(str(challenge.id), code)
    send_email(
        user.email,
        f"Your Sandeshaya sign-in code: {code}",
        f"Your sign-in code is {code}\n\n"
        f"It expires in {settings.login_code_minutes} minutes. "
        "If you didn't try to sign in, change your password.",
    )
    db.commit()

    return LoginChallengeOut(
        challenge_id=challenge.id,
        sent_to=mask_email(user.email),
        expires_in_seconds=settings.login_code_minutes * 60,
    )


@router.post("/verify", response_model=SessionOut)
def verify_code(body: VerifyCodeIn, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(f"verify:ip:{client_ip(request)}", limit=30, window_seconds=FIFTEEN_MINUTES)

    challenge = db.get(LoginChallenge, body.challenge_id, with_for_update=True)
    settings = get_settings()
    if (
        challenge is None
        or challenge.consumed_at is not None
        or challenge.expires_at <= now()
        or challenge.attempts >= settings.login_code_max_attempts
        or not challenge.user.is_active
    ):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, BAD_CODE)

    challenge.attempts += 1
    if not codes_match(challenge.code_hash, str(challenge.id), body.code):
        db.commit()  # keep the attempt count
        left = settings.login_code_max_attempts - challenge.attempts
        detail = BAD_CODE if left <= 0 else f"That code is wrong. {left} attempt(s) left."
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, detail)

    challenge.consumed_at = now()
    token, session = start_session(
        db, challenge.user, client_ip(request), request.headers.get("user-agent")
    )
    audit(db, challenge.user, "auth.login", "user", challenge.user.id)
    db.commit()
    return SessionOut(token=token, expires_at=session.expires_at, user=challenge.user)


@router.get("/me", response_model=StaffUserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.patch("/me", response_model=StaffUserOut)
def update_own_details(
    body: AccountDetailsIn,
    user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin only: Editors can view their profile but the Admin manages it."""
    ensure_email_free(db, body.email, except_user=user)
    if user.byline == user.name:
        user.byline = body.name
    old_email = user.email
    user.name = body.name
    user.email = normalize_email(body.email)
    audit(db, user, "user.update_own", "user", user.id, email=user.email,
          **({"previous_email": old_email} if old_email != user.email else {}))
    db.commit()
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(session: UserSession = Depends(get_current_session), db: Session = Depends(get_db)):
    session.revoked_at = now()
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/password/forgot", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(body: ForgotPasswordIn, request: Request, db: Session = Depends(get_db)):
    """Always answers the same way, so it can't be used to find accounts."""
    email = normalize_email(body.email)
    check_rate_limit(f"forgot:ip:{client_ip(request)}", limit=10, window_seconds=FIFTEEN_MINUTES)
    check_rate_limit(f"forgot:email:{email}", limit=3, window_seconds=FIFTEEN_MINUTES)

    user = find_user_by_email(db, email)
    if user is not None and user.is_active:
        send_password_link(db, user, "reset")
        db.commit()
    return {"message": "If that email belongs to a staff account, a reset link has been sent."}


@router.post("/password/reset", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(body: ResetPasswordIn, request: Request, db: Session = Depends(get_db)):
    check_rate_limit(f"reset:ip:{client_ip(request)}", limit=10, window_seconds=FIFTEEN_MINUTES)

    link = db.scalar(
        select(PasswordToken)
        .where(PasswordToken.token_hash == hash_token(body.token))
        .with_for_update()
    )
    if (
        link is None
        or link.consumed_at is not None
        or link.expires_at <= now()
        or not link.user.is_active
    ):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, BAD_LINK)

    user = link.user
    link.consumed_at = now()
    user.password_hash = hash_password(body.password)
    user.password_changed_at = now()
    # A new password signs out every browser, in case the old one leaked.
    revoke_all_sessions(db, user)
    audit(db, user, "auth.password_set", "user", user.id, via=link.purpose)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
