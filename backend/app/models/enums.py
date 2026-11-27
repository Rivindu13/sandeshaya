"""
Shared value lists for the newsroom tables.

These must match the frontend constants:
- roles:        frontend/apps/web/src/constants/roles.ts
- permissions:  frontend/apps/web/src/constants/permissions.ts
- statuses:     frontend/apps/web/src/features/cms/types.ts
"""

from enum import StrEnum


class UserRole(StrEnum):
    ADMIN = "admin"
    EDITOR = "editor"


class EditorPermission(StrEnum):
    ARTICLES_WRITE = "articles.write"
    ARTICLES_SUBMIT = "articles.submit"
    MEDIA_UPLOAD = "media.upload"
    TICKER_MANAGE = "ticker.manage"
    ADS_MANAGE = "ads.manage"
    COMMENTS_MODERATE = "comments.moderate"


ALL_EDITOR_PERMISSIONS = list(EditorPermission)

DEFAULT_EDITOR_PERMISSIONS = [
    EditorPermission.ARTICLES_WRITE,
    EditorPermission.ARTICLES_SUBMIT,
    EditorPermission.MEDIA_UPLOAD,
]

# One Admin plus up to this many Editors.
MAX_EDITORS = 3


class ArticleStatus(StrEnum):
    """Editorial workflow: draft -> pending -> approved -> published.

    An Admin can reject a pending article (back to the Editor) and archive
    a published one. Only the Admin may approve or publish.
    """

    DRAFT = "draft"
    PENDING = "pending"
    APPROVED = "approved"
    PUBLISHED = "published"
    REJECTED = "rejected"
    ARCHIVED = "archived"


def sql_in_list(values: type[StrEnum]) -> str:
    """Render enum values for a CHECK constraint, e.g. "'a', 'b'"."""
    return ", ".join(f"'{v.value}'" for v in values)
