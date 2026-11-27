"""Request and response shapes for staff login and account management."""

from datetime import datetime
from uuid import UUID

from pydantic import EmailStr, Field, field_validator

from app.core.security import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH
from app.models.enums import EditorPermission
from app.schemas.news import ApiModel


def _clean_name(value: str) -> str:
    value = " ".join(value.split())
    if len(value) < 2:
        raise ValueError("Please enter a name (at least 2 characters)")
    return value


class StaffUserOut(ApiModel):
    """A CMS account as the frontend's CmsUser / SessionUser types expect it."""

    id: UUID
    name: str
    email: str
    phone: str | None
    role: str
    permissions: list[str]
    created_at: datetime
    # False until the person has set a password from their invite link.
    has_password: bool


# --- Login ----------------------------------------------------------------

class LoginIn(ApiModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=PASSWORD_MAX_LENGTH)


class LoginChallengeOut(ApiModel):
    challenge_id: UUID
    sent_to: str
    expires_in_seconds: int


class VerifyCodeIn(ApiModel):
    challenge_id: UUID
    code: str = Field(pattern=r"^\d{6}$")


class SessionOut(ApiModel):
    token: str
    expires_at: datetime
    user: StaffUserOut


# --- Passwords -------------------------------------------------------------

class ForgotPasswordIn(ApiModel):
    email: EmailStr


class ResetPasswordIn(ApiModel):
    token: str = Field(min_length=20, max_length=200)
    password: str = Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)


# --- Account details -------------------------------------------------------

class AccountDetailsIn(ApiModel):
    name: str = Field(max_length=100)
    email: EmailStr

    _name = field_validator("name")(_clean_name)


class CreateEditorIn(AccountDetailsIn):
    permissions: list[EditorPermission] = []


class UpdateEditorIn(AccountDetailsIn):
    permissions: list[EditorPermission]
