
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    get_current_user,
    password_hasher,
    verify_password,
)
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    StaffOut,
    TokenResponse,
)


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"],
)

# Used to keep unknown-user password checks comparable.
DUMMY_HASH = password_hasher.hash(
    "not-a-real-account-password"
)


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
):
    email = str(payload.email).strip().lower()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    stored_hash = (
        user.password_hash
        if user is not None and user.password_hash
        else DUMMY_HASH
    )

    password_valid = verify_password(
        payload.password,
        stored_hash,
    )

    if (
        user is None
        or not user.is_active
        or not user.password_hash
        or not password_valid
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return TokenResponse(
        access_token=create_access_token(user.id)
    )


@router.get("/me", response_model=StaffOut)
def get_my_profile(
    user: User = Depends(get_current_user),
):
    return user
