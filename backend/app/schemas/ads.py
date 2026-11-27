import re
from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import Field, field_validator, model_validator

from app.schemas.news import ApiModel

Slot = Literal["header", "sidebar", "sidebar-tall", "category-leaderboard", "in-feed", "footer", "popup"]

HTTPS = re.compile(r"^https://[^\s/$.?#][^\s]*$", re.IGNORECASE)
INTERNAL = re.compile(r"^/article/[a-z0-9]+(?:-[a-z0-9]+)*$")
UPLOAD_KEY = re.compile(r"^uploads/[^/\\]+$")


class AdIn(ApiModel):
    title: str = Field(min_length=2, max_length=150)
    destination_url: str = Field(max_length=1000)
    # Either a banner uploaded to the media library, or an https image address.
    image_object_key: str | None = Field(default=None, max_length=500)
    image_url: str | None = Field(default=None, max_length=1000)
    is_active: bool = True
    starts_at: datetime | None = None
    ends_at: datetime | None = None

    @field_validator("title")
    @classmethod
    def _title(cls, v: str) -> str:
        return " ".join(v.split())

    @field_validator("destination_url")
    @classmethod
    def _destination(cls, v: str) -> str:
        v = v.strip()
        if not (HTTPS.match(v) or INTERNAL.match(v)):
            raise ValueError("The ad link must be a full https:// address (or one of our articles)")
        return v

    @field_validator("image_url")
    @classmethod
    def _image_url(cls, v: str | None) -> str | None:
        v = (v or "").strip() or None
        if v and not HTTPS.match(v):
            raise ValueError("The banner image address must start with https://")
        return v

    @field_validator("image_object_key")
    @classmethod
    def _image_key(cls, v: str | None) -> str | None:
        v = (v or "").strip() or None
        if v and not UPLOAD_KEY.match(v):
            raise ValueError("Invalid banner reference")
        return v

    @model_validator(mode="after")
    def _checks(self):
        if not self.image_object_key and not self.image_url:
            raise ValueError("Please upload a banner or give its https:// address")
        if self.starts_at and self.ends_at and self.ends_at <= self.starts_at:
            raise ValueError("The end date must be after the start date")
        return self


class AdActiveIn(ApiModel):
    is_active: bool


class PublicAd(ApiModel):
    id: UUID
    slot: str
    title: str
    image_url: str
    destination_url: str


class CmsAd(ApiModel):
    id: UUID
    slot: str
    title: str
    image_url: str
    image_object_key: str | None
    external_image_url: str | None
    destination_url: str
    is_active: bool
    starts_at: datetime | None
    ends_at: datetime | None
    # "live", "paused", "scheduled" (not started) or "ended".
    status: Literal["live", "paused", "scheduled", "ended"]
    impressions: int
    clicks: int
    updated_by: str | None
    updated_at: datetime


class AdClickOut(ApiModel):
    destination_url: str
