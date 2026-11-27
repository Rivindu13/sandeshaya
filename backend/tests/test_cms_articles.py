import pytest

from app.models.category import Category
from app.models.enums import UserRole
from tests.conftest import make_user, sign_in

ARTICLES = "/api/v1/cms/articles"


@pytest.fixture(autouse=True)
def categories(db):
    db.add_all([
        Category(name="Politics", name_sinhala="දේශපාලන", slug="politics", sort_order=1),
        Category(name="Sports", name_sinhala="ක්‍රීඩා", slug="sports", sort_order=2),
    ])
    db.commit()


@pytest.fixture
def admin_h(client, admin):
    return sign_in(client, "admin@sandeshaya.lk")


@pytest.fixture
def editor_h(client, editor):
    return sign_in(client, "editor1@sandeshaya.lk")


def draft(**overrides):
    body = {
        "title": "පාර්ලිමේන්තුවේ නව පනතක්",
        "summary": "A summary that is long enough to pass.",
        "content": "First paragraph.\n\nSecond paragraph.",
        "categorySlug": "politics",
    }
    return body | overrides


def create(client, headers, **overrides):
    res = client.post(ARTICLES, headers=headers, json=draft(**overrides))
    assert res.status_code == 201, res.text
    return res.json()


def act(client, headers, article_id, action, reason=None):
    return client.post(
        f"{ARTICLES}/{article_id}/transition", headers=headers,
        json={"action": action, "reason": reason},
    )


def public(client, slug):
    return client.get(f"/api/v1/articles/{slug}")


# --- The full journey ----------------------------------------------------

def test_editor_draft_to_published_article(client, admin_h, editor_h):
    article = create(client, editor_h)
    assert article["status"] == "draft"
    assert article["allowedActions"] == ["submit"]
    assert article["slug"].startswith("article-")  # Sinhala-only title -> random slug
    assert public(client, article["slug"]).status_code == 404

    pending = act(client, editor_h, article["id"], "submit").json()
    assert pending["status"] == "pending"
    assert pending["canEdit"] is False  # locked while the Admin reviews it

    approved = act(client, admin_h, article["id"], "approve").json()
    assert approved["status"] == "approved"
    assert public(client, article["slug"]).status_code == 404  # approved isn't public yet

    published = act(client, admin_h, article["id"], "publish").json()
    assert published["status"] == "published"
    assert published["publishedAt"] is not None
    assert public(client, article["slug"]).status_code == 200

    history = [e["action"] for e in published["history"]]
    assert history == ["publish", "approve", "submit", "created"]


def test_rejection_goes_back_to_the_editor_with_a_reason(client, admin_h, editor_h):
    article = create(client, editor_h)
    act(client, editor_h, article["id"], "submit")

    no_reason = act(client, admin_h, article["id"], "reject")
    assert no_reason.status_code == 422

    rejected = act(client, admin_h, article["id"], "reject", "Please add a second source.").json()
    assert rejected["status"] == "rejected"
    assert rejected["rejectionReason"] == "Please add a second source."

    # The Editor can edit and resubmit; resubmitting clears the reason.
    seen = client.get(f"{ARTICLES}/{article['id']}", headers=editor_h).json()
    assert seen["canEdit"] is True and seen["allowedActions"] == ["submit"]
    client.patch(f"{ARTICLES}/{article['id']}", headers=editor_h,
                 json=draft(content="Now with a second source quoted."))
    again = act(client, editor_h, article["id"], "submit").json()
    assert again["status"] == "pending" and again["rejectionReason"] is None


def test_archiving_takes_an_article_off_the_site_and_can_be_undone(client, admin_h):
    article = create(client, admin_h, slug="budget-2027")
    act(client, admin_h, article["id"], "publish")
    assert public(client, "budget-2027").status_code == 200

    archived = act(client, admin_h, article["id"], "archive").json()
    assert archived["status"] == "archived"
    assert public(client, "budget-2027").status_code == 404

    restored = act(client, admin_h, article["id"], "publish").json()
    assert restored["status"] == "published"
    assert restored["publishedAt"] == archived["publishedAt"]  # original date kept


# --- Who may do what -----------------------------------------------------

@pytest.mark.parametrize("action", ["approve", "reject", "publish", "archive"])
def test_editors_cannot_review_or_publish(client, editor_h, action):
    article = create(client, editor_h)
    act(client, editor_h, article["id"], "submit")
    res = act(client, editor_h, article["id"], action, "reason")
    assert res.status_code == 403
    assert "Only the Admin" in res.json()["detail"]


def test_editor_without_submit_permission(client, db, admin):
    make_user(db, "writer@sandeshaya.lk", permissions=["articles.write"])
    h = sign_in(client, "writer@sandeshaya.lk")
    article = create(client, h)
    assert article["allowedActions"] == []
    res = act(client, h, article["id"], "submit")
    assert res.status_code == 403
    assert "permission to submit" in res.json()["detail"]


def test_editor_without_write_permission_cannot_create(client, db):
    make_user(db, "reader@sandeshaya.lk", permissions=[])
    h = sign_in(client, "reader@sandeshaya.lk")
    assert client.post(ARTICLES, headers=h, json=draft()).status_code == 403


def test_editors_only_see_their_own_articles(client, db, admin_h, editor_h):
    make_user(db, "editor2@sandeshaya.lk")
    other_h = sign_in(client, "editor2@sandeshaya.lk")
    mine = create(client, editor_h, title="Editor one's story")
    theirs = create(client, other_h, title="Editor two's story")
    create(client, admin_h, title="The Admin's own story")

    listed = [a["id"] for a in client.get(ARTICLES, headers=editor_h).json()]
    assert listed == [mine["id"]]
    assert client.get(f"{ARTICLES}/{theirs['id']}", headers=editor_h).status_code == 404
    assert client.patch(f"{ARTICLES}/{theirs['id']}", headers=editor_h, json=draft()).status_code == 404
    assert len(client.get(ARTICLES, headers=admin_h).json()) == 3

    stats = client.get(f"{ARTICLES}/stats", headers=editor_h).json()
    assert stats["totalArticles"] == 1


def test_editor_cannot_edit_after_submitting(client, editor_h):
    article = create(client, editor_h)
    act(client, editor_h, article["id"], "submit")
    res = client.patch(f"{ARTICLES}/{article['id']}", headers=editor_h, json=draft())
    assert res.status_code == 409


def test_admin_can_correct_a_published_article(client, admin_h, editor_h):
    article = create(client, editor_h, slug="cricket-final")
    act(client, admin_h, article["id"], "publish")
    fixed = client.patch(f"{ARTICLES}/{article['id']}", headers=admin_h,
                         json=draft(slug="cricket-final", title="Corrected headline here"))
    assert fixed.status_code == 200
    assert fixed.json()["status"] == "published"
    assert public(client, "cricket-final").json()["title"] == "Corrected headline here"


def test_wrong_state_is_a_conflict(client, admin_h):
    article = create(client, admin_h)
    assert act(client, admin_h, article["id"], "archive").status_code == 409
    assert act(client, admin_h, article["id"], "approve").status_code == 409


# --- Slugs, lead story, delete ------------------------------------------

def test_slug_is_locked_after_publication(client, admin_h):
    article = create(client, admin_h, slug="first-link")
    client.patch(f"{ARTICLES}/{article['id']}", headers=admin_h, json=draft(slug="second-link"))
    act(client, admin_h, article["id"], "publish")

    res = client.patch(f"{ARTICLES}/{article['id']}", headers=admin_h, json=draft(slug="third-link"))
    assert res.status_code == 409
    assert public(client, "second-link").status_code == 200


def test_slugs_are_unique_and_validated(client, admin_h):
    create(client, admin_h, slug="same-slug")
    assert client.post(ARTICLES, headers=admin_h, json=draft(slug="same-slug")).status_code == 409
    assert client.post(ARTICLES, headers=admin_h, json=draft(slug="Bad Slug!")).status_code == 422
    english = create(client, admin_h, title="Sri Lanka wins the series")
    assert english["slug"] == "sri-lanka-wins-the-series"
    again = create(client, admin_h, title="Sri Lanka wins the series")
    assert again["slug"].startswith("sri-lanka-wins-the-series-")


def test_only_admin_chooses_one_lead_story(client, admin_h, editor_h):
    first = create(client, admin_h, isLeadStory=True)
    second = create(client, admin_h)
    act(client, admin_h, first["id"], "publish")
    act(client, admin_h, second["id"], "publish")

    swapped = client.patch(f"{ARTICLES}/{second['id']}", headers=admin_h,
                           json=draft(isLeadStory=True)).json()
    assert swapped["isLeadStory"] is True
    assert client.get(f"{ARTICLES}/{first['id']}", headers=admin_h).json()["isLeadStory"] is False
    assert client.get("/api/v1/articles/lead").json()["id"] == second["id"]

    mine = create(client, editor_h)
    res = client.patch(f"{ARTICLES}/{mine['id']}", headers=editor_h, json=draft(isLeadStory=True))
    assert res.status_code == 403


def test_archiving_the_lead_story_clears_it(client, admin_h):
    article = create(client, admin_h, isLeadStory=True)
    act(client, admin_h, article["id"], "publish")
    archived = act(client, admin_h, article["id"], "archive").json()
    assert archived["isLeadStory"] is False


def test_delete_rules(client, admin_h, editor_h):
    mine = create(client, editor_h)
    assert client.delete(f"{ARTICLES}/{mine['id']}", headers=editor_h).status_code == 204

    published = create(client, admin_h)
    act(client, admin_h, published["id"], "publish")
    res = client.delete(f"{ARTICLES}/{published['id']}", headers=admin_h)
    assert res.status_code == 409
    assert "archive" in res.json()["detail"]


def test_body_photo_and_validation(client, admin_h):
    from tests.test_media import image_bytes, upload

    photo = upload(client, admin_h, image_bytes()).json()
    article = create(client, admin_h, bodyPhoto={
        "objectKey": photo["objectKey"], "caption": "At the stadium", "altText": "Crowd",
    })
    assert article["bodyPhoto"] == {
        "objectKey": photo["objectKey"], "caption": "At the stadium", "altText": "Crowd",
        "url": photo["url"],
    }
    bad = client.post(ARTICLES, headers=admin_h, json=draft(
        bodyPhoto={"objectKey": "../secrets.txt", "caption": "", "altText": "x"}))
    assert bad.status_code == 422
    assert client.post(ARTICLES, headers=admin_h, json=draft(categorySlug="nope")).status_code == 422


def test_cms_requires_sign_in(client):
    assert client.get(ARTICLES).status_code == 401
    assert client.post(ARTICLES, json=draft()).status_code == 401
