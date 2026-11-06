
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str


class AuthorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    name: str
    byline: str


class ArticleSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    slug: str
    excerpt: str | None
    featured_image_url: str | None
    is_featured: bool
    is_breaking: bool
    published_at: datetime | None

    author: AuthorOut
    category: CategoryOut


class ArticleDetail(ArticleSummary):
    content: str
    photographer_credit: str | None
    seo_title: str | None
    seo_description: str | None
