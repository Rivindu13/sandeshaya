"""
Public API response shapes.

Field names are sent as camelCase (e.g. ``nameSinhala``, ``publishedAt``) so
they match the frontend types in
frontend/apps/web/src/features/articles/types.ts without any renaming.
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class ApiModel(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )


class CategoryOut(ApiModel):
    id: UUID
    name: str
    name_sinhala: str
    slug: str
    description: str | None
    sort_order: int


class ArticleCategoryOut(ApiModel):
    id: UUID
    slug: str
    name: str
    name_sinhala: str


class AuthorOut(ApiModel):
    id: UUID
    # The byline readers see (Article.credited_author), not the account name.
    name: str


class ArticleSummary(ApiModel):
    id: UUID
    slug: str
    title: str
    summary: str
    category: ArticleCategoryOut
    author: AuthorOut = Field(validation_alias="credited_author")
    photographer_credit: str | None
    # Path of the processed cover image on the website, e.g. /media/<id>/article.webp.
    cover_image_url: str | None
    cover_image_alt: str | None
    is_lead_story: bool
    is_breaking: bool
    published_at: datetime
    view_count: int
    like_count: int


class PublicBodyPhoto(ApiModel):
    url: str
    download_url: str
    caption: str | None
    alt_text: str


class ArticleDetail(ArticleSummary):
    content: str
    body_photo: PublicBodyPhoto | None = Field(validation_alias="public_body_photo")
    photographer_name: str | None
    seo_title: str | None
    seo_description: str | None


class ViewCountOut(ApiModel):
    slug: str
    view_count: int
