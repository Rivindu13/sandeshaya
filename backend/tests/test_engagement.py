from datetime import datetime, timezone

import pytest
from sqlalchemy import select

from app.models.article import Article
from app.models.audit import AuditEvent
from app.models.category import Category
from app.models.engagement import ArticleLike, Comment
from app.models.enums import ArticleStatus
from tests.conftest import make_user, sign_in

READER_A = {"X-Reader-Id": "reader-aaaaaaaaaaaaaaaaaaaaaaaa"}
READER_B = {"X-Reader-Id": "reader-bbbbbbbbbbbbbbbbbbbbbbbb"}


@pytest.fixture
def article(db, admin):
    category = Category(name="Sports", name_sinhala="ක්‍රීඩා", slug="sports")
    db.add(category)
    db.flush()
    art = Article(
        title="Cricket final", slug="cricket-final", summary="A summary long enough.",
        content="Body", category_id=category.id, author_id=admin.id,
        status=ArticleStatus.PUBLISHED, published_at=datetime.now(timezone.utc),
        view_count=10, like_count=0,
    )
    draft = Article(
        title="Draft story", slug="draft-story", summary="A summary long enough.",
        content="Body", category_id=category.id, author_id=admin.id, status=ArticleStatus.DRAFT,
    )
    db.add_all([art, draft])
    db.commit()
    return art


def comment(**overrides):
    return {
        "authorName": "කසුන් පෙරේරා", "authorEmail": "kasun@example.com",
        "content": "Great match report, thank you!", **overrides,
    }


# --- Views ---------------------------------------------------------------

def test_a_view_counts_once_per_browser_per_half_hour(client, article):
    first = client.post("/api/v1/articles/cricket-final/view", headers=READER_A).json()
    again = client.post("/api/v1/articles/cricket-final/view", headers=READER_A).json()
    other = client.post("/api/v1/articles/cricket-final/view", headers=READER_B).json()
    assert (first["counted"], first["viewCount"]) == (True, 11)
    assert (again["counted"], again["viewCount"]) == (False, 11)  # refresh doesn't inflate
    assert (other["counted"], other["viewCount"]) == (True, 12)


def test_views_and_likes_only_on_published_articles(client, article):
    assert client.post("/api/v1/articles/draft-story/view", headers=READER_A).status_code == 404
    assert client.put("/api/v1/articles/draft-story/like", headers=READER_A,
                      json={"liked": True}).status_code == 404


# --- Likes ---------------------------------------------------------------

def test_one_like_per_browser(client, article, db):
    url = "/api/v1/articles/cricket-final/like"
    assert client.get(url, headers=READER_A).json() == {"liked": False, "likeCount": 0}

    for _ in range(3):  # clicking (or scripting) repeatedly counts once
        res = client.put(url, headers=READER_A, json={"liked": True}).json()
    assert res == {"liked": True, "likeCount": 1}
    assert client.put(url, headers=READER_B, json={"liked": True}).json()["likeCount"] == 2
    assert client.get(url, headers=READER_A).json() == {"liked": True, "likeCount": 2}
    assert client.get(url, headers=READER_B | {"X-Reader-Id": "reader-cccccccccccccccccccccccc"}).json()["liked"] is False

    client.put(url, headers=READER_A, json={"liked": False})
    res = client.put(url, headers=READER_A, json={"liked": False}).json()  # unliking twice is safe
    assert res == {"liked": False, "likeCount": 1}

    # Only a keyed hash of the reader id is stored.
    stored = db.scalars(select(ArticleLike.reader_hash)).all()
    assert stored and all("reader-" not in h for h in stored)


def test_likes_need_a_reader_id(client, article):
    url = "/api/v1/articles/cricket-final/like"
    assert client.put(url, json={"liked": True}).status_code == 400
    assert client.put(url, headers={"X-Reader-Id": "short"}, json={"liked": True}).status_code == 400


# --- Comments: readers ----------------------------------------------------

def test_comments_are_held_until_approved(client, article, admin):
    url = "/api/v1/articles/cricket-final/comments"
    res = client.post(url, headers=READER_A, json=comment())
    assert res.status_code == 202
    assert res.json()["status"] == "pending"
    assert client.get(url).json() == []  # not shown yet

    admin_h = sign_in(client, "admin@sandeshaya.lk")
    queue = client.get("/api/v1/cms/comments", headers=admin_h).json()
    assert len(queue) == 1 and queue[0]["authorEmail"] == "kasun@example.com"
    client.post(f"/api/v1/cms/comments/{queue[0]['id']}/moderate", headers=admin_h, json={"action": "approve"})

    shown = client.get(url).json()
    assert [c["content"] for c in shown] == ["Great match report, thank you!"]
    assert "authorEmail" not in shown[0]  # email is never public


def test_comment_text_is_cleaned_and_kept_as_plain_text(client, article, db):
    client.post("/api/v1/articles/cricket-final/comments", headers=READER_A, json=comment(
        authorName="  Kasun‮  Perera ", content="<script>alert(1)</script>\r\n\r\n\r\n\r\nNice\x00!",
    ))
    saved = db.scalar(select(Comment))
    assert saved.author_name == "Kasun Perera"
    # Stored as typed (minus invisible control characters); the site always
    # shows comments as text, so the tag is harmless.
    assert saved.content == "<script>alert(1)</script>\n\nNice!"


@pytest.mark.parametrize(("overrides", "status_code"), [
    ({"content": "Hi"}, 422),
    ({"content": "x" * 2001}, 422),
    ({"authorEmail": "not-an-email"}, 422),
    ({"authorName": "A"}, 422),
    ({"content": "see http://a.example http://b.example http://c.example"}, 422),
])
def test_bad_comments_are_refused(client, article, overrides, status_code):
    res = client.post("/api/v1/articles/cricket-final/comments", headers=READER_A, json=comment(**overrides))
    assert res.status_code == status_code


def test_bots_filling_the_hidden_field_are_silently_ignored(client, article, db):
    res = client.post("/api/v1/articles/cricket-final/comments", headers=READER_A,
                      json=comment(website="http://spam.example"))
    assert res.status_code == 202
    assert db.scalar(select(Comment)) is None


def test_duplicates_and_floods_are_blocked(client, article):
    url = "/api/v1/articles/cricket-final/comments"
    assert client.post(url, headers=READER_A, json=comment()).status_code == 202
    assert client.post(url, headers=READER_A, json=comment()).status_code == 409
    client.post(url, headers=READER_A, json=comment(content="Second different comment"))
    flood = client.post(url, headers=READER_A, json=comment(content="Fourth comment here"))
    assert flood.status_code == 429  # 3 per 10 minutes per browser


def test_comments_need_a_published_article_and_reader_id(client, article):
    assert client.post("/api/v1/articles/draft-story/comments", headers=READER_A, json=comment()).status_code == 404
    assert client.post("/api/v1/articles/cricket-final/comments", json=comment()).status_code == 400


# --- Comments: moderation ------------------------------------------------

def test_moderation_permission(client, db, article, editor):
    client.post("/api/v1/articles/cricket-final/comments", headers=READER_A, json=comment())
    editor_h = sign_in(client, "editor1@sandeshaya.lk")
    assert client.get("/api/v1/cms/comments", headers=editor_h).status_code == 403

    make_user(db, "mod@sandeshaya.lk", permissions=["comments.moderate"])
    mod_h = sign_in(client, "mod@sandeshaya.lk")
    queue = client.get("/api/v1/cms/comments", headers=mod_h).json()
    rejected = client.post(f"/api/v1/cms/comments/{queue[0]['id']}/moderate", headers=mod_h,
                           json={"action": "reject"}).json()
    assert rejected["status"] == "rejected" and rejected["moderatedBy"] == "mod"
    assert client.get("/api/v1/articles/cricket-final/comments").json() == []
    assert client.get("/api/v1/cms/comments/stats", headers=mod_h).json() == {
        "pending": 0, "approved": 0, "rejected": 1,
    }
    assert client.get("/api/v1/cms/comments").status_code == 401


def test_moderation_is_audited(client, db, article, admin):
    client.post("/api/v1/articles/cricket-final/comments", headers=READER_A, json=comment())
    admin_h = sign_in(client, "admin@sandeshaya.lk")
    cid = client.get("/api/v1/cms/comments", headers=admin_h).json()[0]["id"]
    client.post(f"/api/v1/cms/comments/{cid}/moderate", headers=admin_h, json={"action": "approve"})
    assert client.delete(f"/api/v1/cms/comments/{cid}", headers=admin_h).status_code == 204

    actions = db.scalars(select(AuditEvent.action).where(AuditEvent.action.startswith("comment."))
                         .order_by(AuditEvent.created_at)).all()
    assert actions == ["comment.approve", "comment.delete"]


def test_new_permission_can_be_given_to_editors(client, admin, editor):
    admin_h = sign_in(client, "admin@sandeshaya.lk")
    res = client.patch(f"/api/v1/admin/users/{editor.id}", headers=admin_h, json={
        "name": "Editor 1", "email": "editor1@sandeshaya.lk", "permissions": ["comments.moderate"],
    })
    assert res.status_code == 200
    assert res.json()["permissions"] == ["comments.moderate"]
