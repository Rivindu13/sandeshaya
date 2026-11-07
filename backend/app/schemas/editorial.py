
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.news import ArticleDetail


class ArticleCreate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    title: str = Field(min_length=5, max_length=250)
    content: str = Field(min_length=20)
    category_id: UUID

    excerpt: str | None = Field(
        default=None, max_length=500
    )

    seo_title: str | None = Field(
        default=None, max_length=200
    )

    seo_description: str | None = Field(
        default=None, max_length=320
    )


class ArticleUpdate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )

    title: str | None = Field(
        default=None, min_length=5, max_length=250
    )
    content: str | None = Field(
        default=None, min_length=20
    )
    category_id: UUID | None = None

    excerpt: str | None = Field(
        default=None, max_length=500
    )
    seo_title: str | None = Field(
        default=None, max_length=200
    )
    seo_description: str | None = Field(
        default=None, max_length=320
    )


class StaffArticleOut(ArticleDetail):
    status: str
    author_id: UUID
    category_id: UUID
    created_at: datetime
    updated_at: datetime


class PlacementUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    is_featured: bool | None = None
    is_breaking: bool | None = None
