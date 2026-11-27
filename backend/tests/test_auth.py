from datetime import timedelta

from sqlalchemy import select, update

from app.models.auth import LoginChallenge, UserSession
from tests.conftest import (
    PASSWORD,
    code_from_email,
    make_user,
    sign_in,
    token_from_email,
)

LOGIN = "/api/v1/auth/login"
VERIFY = "/api/v1/auth/verify"
ME = "/api/v1/auth/me"


def test_full_login_returns_session_and_account(client, editor):
    headers = sign_in(client, "editor1@sandeshaya.lk")
    me = client.get(ME, headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "editor1@sandeshaya.lk"
    assert me.json()["role"] == "editor"
    assert "articles.write" in me.json()["permissions"]


def test_email_is_case_insensitive(client, editor):
    res = client.post(LOGIN, json={"email": "Editor1@Sandeshaya.LK", "password": PASSWORD})
    assert res.status_code == 200
    assert res.json()["sentTo"] == "e*****1@sandeshaya.lk"


def test_wrong_password_and_unknown_email_give_the_same_answer(client, editor):
    wrong = client.post(LOGIN, json={"email": "editor1@sandeshaya.lk", "password": "nope"})
    unknown = client.post(LOGIN, json={"email": "nobody@sandeshaya.lk", "password": "nope"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_account_without_password_cannot_log_in(client, db):
    make_user(db, "new@sandeshaya.lk", password=None)
    res = client.post(LOGIN, json={"email": "new@sandeshaya.lk", "password": "anything"})
    assert res.status_code == 401


def test_wrong_code_counts_attempts_then_locks(client, editor):
    challenge_id = client.post(
        LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD}
    ).json()["challengeId"]
    real = code_from_email("editor1@sandeshaya.lk")
    wrong = "000000" if real != "000000" else "111111"

    for left in (4, 3, 2, 1):
        res = client.post(VERIFY, json={"challengeId": challenge_id, "code": wrong})
        assert res.status_code == 401
        assert f"{left} attempt" in res.json()["detail"]
    client.post(VERIFY, json={"challengeId": challenge_id, "code": wrong})

    # Even the right code no longer works after 5 wrong tries.
    res = client.post(VERIFY, json={"challengeId": challenge_id, "code": real})
    assert res.status_code == 401


def test_code_works_only_once(client, editor):
    challenge_id = client.post(
        LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD}
    ).json()["challengeId"]
    code = code_from_email("editor1@sandeshaya.lk")
    assert client.post(VERIFY, json={"challengeId": challenge_id, "code": code}).status_code == 200
    assert client.post(VERIFY, json={"challengeId": challenge_id, "code": code}).status_code == 401


def test_expired_code_is_rejected(client, editor, db):
    challenge_id = client.post(
        LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD}
    ).json()["challengeId"]
    db.execute(
        update(LoginChallenge).values(expires_at=LoginChallenge.created_at - timedelta(minutes=1))
    )
    db.commit()
    code = code_from_email("editor1@sandeshaya.lk")
    assert client.post(VERIFY, json={"challengeId": challenge_id, "code": code}).status_code == 401


def test_new_login_cancels_older_code(client, editor):
    first = client.post(LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD})
    first_code = code_from_email("editor1@sandeshaya.lk")
    client.post(LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD})
    res = client.post(
        VERIFY, json={"challengeId": first.json()["challengeId"], "code": first_code}
    )
    assert res.status_code == 401


def test_login_is_rate_limited_per_email(client, editor):
    for _ in range(5):
        client.post(LOGIN, json={"email": "editor1@sandeshaya.lk", "password": "wrong"})
    res = client.post(LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD})
    assert res.status_code == 429
    assert "Retry-After" in res.headers


def test_me_requires_a_valid_session(client):
    assert client.get(ME).status_code == 401
    assert client.get(ME, headers={"Authorization": "Bearer made-up"}).status_code == 401


def test_logout_ends_the_session(client, editor):
    headers = sign_in(client, "editor1@sandeshaya.lk")
    assert client.post("/api/v1/auth/logout", headers=headers).status_code == 204
    assert client.get(ME, headers=headers).status_code == 401


def test_expired_session_is_rejected(client, editor, db):
    headers = sign_in(client, "editor1@sandeshaya.lk")
    db.execute(update(UserSession).values(expires_at=UserSession.created_at))
    db.commit()
    assert client.get(ME, headers=headers).status_code == 401


def test_session_token_is_not_stored_in_plain_text(client, editor, db):
    headers = sign_in(client, "editor1@sandeshaya.lk")
    token = headers["Authorization"].split()[1]
    stored = db.scalars(select(UserSession.token_hash)).all()
    assert token not in stored


def test_forgot_password_does_not_reveal_accounts(client, editor):
    known = client.post("/api/v1/auth/password/forgot", json={"email": "editor1@sandeshaya.lk"})
    unknown = client.post("/api/v1/auth/password/forgot", json={"email": "nobody@sandeshaya.lk"})
    assert known.status_code == unknown.status_code == 202
    assert known.json() == unknown.json()


def test_reset_password_flow_signs_out_old_sessions(client, editor):
    old_session = sign_in(client, "editor1@sandeshaya.lk")

    client.post("/api/v1/auth/password/forgot", json={"email": "editor1@sandeshaya.lk"})
    token = token_from_email("editor1@sandeshaya.lk")
    res = client.post(
        "/api/v1/auth/password/reset", json={"token": token, "password": "a brand new password"}
    )
    assert res.status_code == 204

    assert client.get(ME, headers=old_session).status_code == 401
    assert client.post(
        LOGIN, json={"email": "editor1@sandeshaya.lk", "password": PASSWORD}
    ).status_code == 401
    sign_in(client, "editor1@sandeshaya.lk", "a brand new password")

    # The link works once only.
    again = client.post(
        "/api/v1/auth/password/reset", json={"token": token, "password": "another password!"}
    )
    assert again.status_code == 400


def test_short_passwords_are_rejected(client, editor):
    client.post("/api/v1/auth/password/forgot", json={"email": "editor1@sandeshaya.lk"})
    token = token_from_email("editor1@sandeshaya.lk")
    res = client.post("/api/v1/auth/password/reset", json={"token": token, "password": "short"})
    assert res.status_code == 422


def test_only_admin_can_edit_own_details(client, admin, editor):
    editor_headers = sign_in(client, "editor1@sandeshaya.lk")
    res = client.patch(
        ME, headers=editor_headers, json={"name": "Hijacked", "email": "x@sandeshaya.lk"}
    )
    assert res.status_code == 403

    admin_headers = sign_in(client, "admin@sandeshaya.lk")
    res = client.patch(
        ME, headers=admin_headers, json={"name": "Chief Editor", "email": "Chief@Sandeshaya.lk"}
    )
    assert res.status_code == 200
    assert res.json()["email"] == "chief@sandeshaya.lk"

    taken = client.patch(
        ME, headers=admin_headers, json={"name": "Chief", "email": "editor1@sandeshaya.lk"}
    )
    assert taken.status_code == 409
