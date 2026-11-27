from sqlalchemy import select

from app.models.article import Article
from app.models.category import Category
from app.models.enums import ArticleStatus
from app.models.user import User
from tests.conftest import last_email, make_user, sign_in, token_from_email

USERS = "/api/v1/admin/users"


def test_editors_cannot_manage_users(client, admin, editor):
    headers = sign_in(client, "editor1@sandeshaya.lk")
    assert client.get(USERS, headers=headers).status_code == 403
    assert client.post(
        USERS, headers=headers, json={"name": "Sneaky", "email": "s@sandeshaya.lk"}
    ).status_code == 403


def test_signed_out_requests_are_refused(client):
    assert client.get(USERS).status_code == 401


def test_admin_creates_editor_who_sets_own_password(client, admin):
    headers = sign_in(client, "admin@sandeshaya.lk")
    res = client.post(
        USERS,
        headers=headers,
        json={
            "name": "  Kasun   Silva ",
            "email": "Kasun@Sandeshaya.lk",
            "permissions": ["ticker.manage", "articles.write", "articles.write"],
        },
    )
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["name"] == "Kasun Silva"
    assert body["email"] == "kasun@sandeshaya.lk"
    assert body["permissions"] == ["articles.write", "ticker.manage"]
    assert body["hasPassword"] is False

    # Invite email -> set password -> sign in.
    assert "Your Sandeshaya CMS account" in last_email("kasun@sandeshaya.lk")["subject"]
    token = token_from_email("kasun@sandeshaya.lk")
    assert client.post(
        "/api/v1/auth/password/reset", json={"token": token, "password": "kasun's new password"}
    ).status_code == 204
    sign_in(client, "kasun@sandeshaya.lk", "kasun's new password")


def test_unknown_permissions_are_rejected(client, admin):
    headers = sign_in(client, "admin@sandeshaya.lk")
    res = client.post(
        USERS,
        headers=headers,
        json={"name": "Ruwan", "email": "ruwan@sandeshaya.lk", "permissions": ["users.delete"]},
    )
    assert res.status_code == 422


def test_at_most_three_editors(client, admin, db):
    for n in range(3):
        make_user(db, f"e{n}@sandeshaya.lk")
    headers = sign_in(client, "admin@sandeshaya.lk")
    res = client.post(USERS, headers=headers, json={"name": "Fourth", "email": "e4@sandeshaya.lk"})
    assert res.status_code == 409
    assert "up to 3" in res.json()["detail"]


def test_duplicate_email_is_rejected(client, admin, editor):
    headers = sign_in(client, "admin@sandeshaya.lk")
    res = client.post(
        USERS, headers=headers, json={"name": "Copy", "email": "EDITOR1@sandeshaya.lk"}
    )
    assert res.status_code == 409


def test_update_editor_saves_everything_or_nothing(client, admin, editor, db):
    make_user(db, "editor2@sandeshaya.lk")
    headers = sign_in(client, "admin@sandeshaya.lk")

    taken = client.patch(
        f"{USERS}/{editor.id}",
        headers=headers,
        json={"name": "Renamed", "email": "editor2@sandeshaya.lk", "permissions": []},
    )
    assert taken.status_code == 409
    db.refresh(editor)
    assert editor.name == "Editor 1"
    assert "articles.write" in editor.permissions

    ok = client.patch(
        f"{USERS}/{editor.id}",
        headers=headers,
        json={"name": "Nimal", "email": "nimal@sandeshaya.lk", "permissions": ["ads.manage"]},
    )
    assert ok.status_code == 200
    assert ok.json()["permissions"] == ["ads.manage"]


def test_permission_change_applies_to_existing_session(client, admin, editor):
    editor_headers = sign_in(client, "editor1@sandeshaya.lk")
    admin_headers = sign_in(client, "admin@sandeshaya.lk")
    client.patch(
        f"{USERS}/{editor.id}",
        headers=admin_headers,
        json={"name": "Editor 1", "email": "editor1@sandeshaya.lk", "permissions": []},
    )
    assert client.get("/api/v1/auth/me", headers=editor_headers).json()["permissions"] == []


def test_admin_account_cannot_be_changed_or_deleted_here(client, admin):
    headers = sign_in(client, "admin@sandeshaya.lk")
    assert client.delete(f"{USERS}/{admin.id}", headers=headers).status_code == 403
    assert client.patch(
        f"{USERS}/{admin.id}",
        headers=headers,
        json={"name": "Xavier", "email": "x@sandeshaya.lk", "permissions": []},
    ).status_code == 403


def test_deleting_editor_signs_them_out(client, admin, editor, db):
    editor_headers = sign_in(client, "editor1@sandeshaya.lk")
    headers = sign_in(client, "admin@sandeshaya.lk")
    assert client.delete(f"{USERS}/{editor.id}", headers=headers).status_code == 204
    assert client.get("/api/v1/auth/me", headers=editor_headers).status_code == 401
    assert db.scalar(select(User).where(User.email == "editor1@sandeshaya.lk")) is None


def test_editor_with_articles_is_deactivated_not_deleted(client, admin, editor, db):
    category = Category(name="Politics", name_sinhala="දේශපාලන", slug="politics")
    db.add(category)
    db.flush()
    db.add(
        Article(
            title="T", slug="t", summary="S", content="C", category_id=category.id,
            author_id=editor.id, status=ArticleStatus.DRAFT,
        )
    )
    db.commit()

    headers = sign_in(client, "admin@sandeshaya.lk")
    assert client.delete(f"{USERS}/{editor.id}", headers=headers).status_code == 204

    db.expire_all()
    kept = db.get(User, editor.id)
    assert kept is not None and kept.is_active is False
    assert [u["email"] for u in client.get(USERS, headers=headers).json()] == ["admin@sandeshaya.lk"]

    # Same email can be invited again; the old row (and its articles) is reused.
    again = client.post(
        USERS, headers=headers, json={"name": "Editor 1", "email": "editor1@sandeshaya.lk"}
    )
    assert again.status_code == 201
    assert again.json()["id"] == str(editor.id)
    assert again.json()["hasPassword"] is False
