import re
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import EmailStr, Field, field_validator

from app.schemas.news import ApiModel

# Control characters (except new lines and tabs) have no place in a comment.
CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f​‪-‮⁦-⁩]")
LINK = re.compile(r"(https?://|www\.)", re.IGNORECASE)
MAX_LINKS = 2


class LikeIn(ApiModel):
    liked: bool


class LikeOut(ApiModel):
    liked: bool
    like_count: int


class ViewOut(ApiModel):
    slug: str
    view_count: int
    counted: bool


class CommentIn(ApiModel):
    author_name: str = Field(min_length=2, max_length=80)
    author_email: EmailStr
    content: str = Field(min_length=5, max_length=2000)
    # Hidden form field. People never see it; spam bots fill it in.
    website: str | None = Field(default=None, max_length=200)

    @field_validator("author_name")
    @classmethod
    def _name(cls, value: str) -> str:
        value = " ".join(CONTROL_CHARS.sub("", value).split())
        if len(value) < 2:
            raise ValueError("Please enter your name")
        return value

    @field_validator("content")
    @classmethod
    def _content(cls, value: str) -> str:
        # Plain text only: it is always shown as text, never as HTML.
        value = CONTROL_CHARS.sub("", value).replace("\r\n", "\n").strip()
        value = re.sub(r"\n{3,}", "\n\n", value)
        if len(value) < 5:
            raise ValueError("The comment must be at least 5 characters")
        if len(LINK.findall(value)) > MAX_LINKS:
            raise ValueError(f"Please include no more than {MAX_LINKS} links")
        return value


class CommentAccepted(ApiModel):
    status: Literal["pending"] = "pending"
    message: str


class PublicComment(ApiModel):
    id: UUID
    author_name: str
    content: str
    created_at: datetime


class CmsComment(PublicComment):
    author_email: str
    status: str
    article_id: UUID
    article_title: str
    article_slug: str
    moderated_by: str | None
    moderated_at: datetime | None


class ModerateIn(ApiModel):
    action: Literal["approve", "reject"]


class CommentStats(ApiModel):
    pending: int
    approved: int
    rejected: int
