import re
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import Field, field_validator

from app.schemas.news import ApiModel

# An article on this site, or an ordinary web address. Nothing else
# (no "javascript:", "data:", protocol-relative "//evil.example", ...).
INTERNAL_LINK = re.compile(r"^/article/[a-z0-9]+(?:-[a-z0-9]+)*$")
EXTERNAL_LINK = re.compile(r"^https://[^\s/$.?#][^\s]*$", re.IGNORECASE)


def clean_link(value: str | None) -> str | None:
    value = (value or "").strip()
    if not value:
        return None
    if INTERNAL_LINK.match(value) or EXTERNAL_LINK.match(value):
        return value
    raise ValueError(
        "The link must be one of our articles (/article/...) or a full https:// address"
    )


class TickerItemIn(ApiModel):
    text: str = Field(min_length=5, max_length=280)
    link_url: str | None = Field(default=None, max_length=500)
    priority: Literal[0, 1, 2] = 0
    # Must be in the future; empty = shows until paused or removed.
    expires_at: datetime | None = None

    @field_validator("text")
    @classmethod
    def _text(cls, value: str) -> str:
        value = " ".join(value.split())
        if len(value) < 5:
            raise ValueError("The alert must be at least 5 characters")
        return value

    _link = field_validator("link_url")(lambda cls, v: clean_link(v))


class TickerItemUpdate(ApiModel):
    """Change any of these; leave the rest out."""

    is_active: bool | None = None
    expires_at: datetime | None = None
    clear_expiry: bool = False
    priority: Literal[0, 1, 2] | None = None


class PublicTickerItem(ApiModel):
    id: UUID
    text: str
    link_url: str | None
    priority: int
    created_at: datetime


class CmsTickerItem(PublicTickerItem):
    is_active: bool
    expires_at: datetime | None
    # "live" (showing now), "paused" or "expired".
    status: Literal["live", "paused", "expired"]
    created_by: str | None
    updated_at: datetime
