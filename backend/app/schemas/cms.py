"""Request and response shapes for the CMS article screens."""

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas.news import ApiModel

SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
# Keys issued by the upload service: "uploads/<name>", no sub-folders.
OBJECT_KEY_PATTERN = r"^uploads/[^/\\]+$"

WorkflowAction = Literal["submit", "approve", "reject", "publish", "archive"]


def _strip(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    return value or None


class BodyPhotoIn(ApiModel):
    object_key: str = Field(pattern=OBJECT_KEY_PATTERN, max_length=500)
    caption: str = Field(default="", max_length=300)
    alt_text: str = Field(min_length=1, max_length=300)


class CoverPhotoIn(ApiModel):
    object_key: str = Field(pattern=OBJECT_KEY_PATTERN, max_length=500)
    alt_text: str = Field(min_length=1, max_length=300)


class ArticleIn(ApiModel):
    """Everything an Editor fills in. Used for create and update."""

    title: str = Field(min_length=5, max_length=250)
    # Optional: generated from the title (or a random id) when left empty.
    slug: str | None = Field(default=None, max_length=240)
    summary: str = Field(min_length=10, max_length=500)
    content: str = Field(min_length=10, max_length=100_000)
    category_slug: str = Field(min_length=1, max_length=100)
    photographer_name: str | None = Field(default=None, max_length=150)
    photographer_credit: str | None = Field(default=None, max_length=150)
    body_photo: BodyPhotoIn | None = None
    # Shown on cards, the homepage lead and at the top of the article.
    cover_photo: CoverPhotoIn | None = None
    # Only the Admin may change this; ignored (kept as is) for Editors.
    is_lead_story: bool | None = None

    @field_validator("title", "summary", "content")
    @classmethod
    def _trim(cls, value: str) -> str:
        return value.strip()

    @field_validator("slug", "photographer_name", "photographer_credit")
    @classmethod
    def _blank_to_none(cls, value: str | None) -> str | None:
        return _strip(value)

    @field_validator("slug")
    @classmethod
    def _slug_format(cls, value: str | None) -> str | None:
        import re

        if value is not None and not re.fullmatch(SLUG_PATTERN, value):
            raise ValueError(
                "The URL slug may use only lowercase English letters, numbers and single hyphens"
            )
        return value


class TransitionIn(ApiModel):
    action: WorkflowAction
    reason: str | None = Field(default=None, max_length=1000)


class CmsArticleListItem(ApiModel):
    id: UUID
    title: str
    slug: str
    category_name: str
    author_name: str
    status: str
    is_lead_story: bool
    published_at: datetime | None
    updated_at: datetime


class ArticleEventOut(ApiModel):
    action: str
    from_status: str | None
    to_status: str | None
    note: str | None
    user_name: str | None
    created_at: datetime


class BodyPhotoOut(ApiModel):
    object_key: str
    caption: str
    alt_text: str
    url: str | None = None


class CoverPhotoOut(ApiModel):
    object_key: str
    alt_text: str
    url: str | None = None


class CmsArticleDetail(ApiModel):
    id: UUID
    title: str
    slug: str
    summary: str
    content: str
    category_slug: str
    author_id: UUID
    author_name: str
    photographer_name: str | None
    photographer_credit: str | None
    body_photo: BodyPhotoOut | None
    cover_photo: CoverPhotoOut | None
    status: str
    rejection_reason: str | None
    is_lead_story: bool
    published_at: datetime | None
    created_at: datetime
    updated_at: datetime
    # What the signed-in account may do with this article right now, so the
    # screen only shows buttons that will work.
    can_edit: bool
    can_delete: bool
    can_change_slug: bool
    can_set_lead_story: bool
    allowed_actions: list[str]
    history: list[ArticleEventOut]


class CmsStats(ApiModel):
    total_articles: int
    published_count: int
    pending_review_count: int
    drafts_count: int
    approved_count: int
    rejected_count: int
    archived_count: int
