"""
Test setup: a separate `sandeshaya_test` database on the same PostgreSQL
server (your development data is never touched). Tables are created fresh
for the test run and emptied before every test.
"""

import os
import re

# Must happen before the app is imported: the engine is built at import time.
os.environ["DB_NAME"] = "sandeshaya_test"
os.environ["ENVIRONMENT"] = "test"
os.environ.setdefault("AUTH_SECRET", "test-secret-" + "x" * 40)
# Uploaded test images go to a throwaway folder, not the dev storage.
import tempfile  # noqa: E402

os.environ["STORAGE_BACKEND"] = "local"
os.environ["LOCAL_STORAGE_DIR"] = tempfile.mkdtemp(prefix="sandeshaya-test-media-")

import psycopg  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.core.config import get_settings  # noqa: E402
from app.core.rate_limit import reset_rate_limits  # noqa: E402
from app.core.security import hash_password  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import SessionLocal, engine  # noqa: E402
import app.models  # noqa: E402,F401
from app.main import app  # noqa: E402
from app.models.enums import DEFAULT_EDITOR_PERMISSIONS, UserRole  # noqa: E402
from app.models.user import User  # noqa: E402
from app.services import mailer  # noqa: E402

PASSWORD = "correct horse battery"


def _create_test_database() -> None:
    s = get_settings()
    with psycopg.connect(
        host=s.db_host, port=s.db_port, user=s.db_user, password=s.db_password,
        dbname="postgres", autocommit=True,
    ) as conn:
        found = conn.execute(
            "SELECT 1 FROM pg_database WHERE datname = %s", (s.db_name,)
        ).fetchone()
        if not found:
            conn.execute(f'CREATE DATABASE "{s.db_name}"')


@pytest.fixture(scope="session", autouse=True)
def database():
    _create_test_database()
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield
    engine.dispose()


@pytest.fixture(autouse=True)
def clean_state(database):
    tables = ", ".join(t.name for t in reversed(Base.metadata.sorted_tables))
    with engine.begin() as conn:
        conn.execute(text(f"TRUNCATE {tables} CASCADE"))
    reset_rate_limits()
    mailer.sent_messages.clear()
    # Tests don't print emails; they read mailer.sent_messages instead.
    original = mailer._deliver
    mailer._deliver = lambda *args: None
    yield
    mailer._deliver = original


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def db():
    with SessionLocal() as session:
        yield session


def make_user(db, email, role=UserRole.EDITOR, password=PASSWORD, **extra):
    user = User(
        email=email,
        name=extra.pop("name", email.split("@")[0]),
        byline=extra.pop("byline", email.split("@")[0]),
        role=role,
        permissions=extra.pop(
            "permissions",
            [] if role == UserRole.ADMIN else [p.value for p in DEFAULT_EDITOR_PERMISSIONS],
        ),
        password_hash=hash_password(password) if password else None,
        **extra,
    )
    db.add(user)
    db.commit()
    return user


@pytest.fixture
def admin(db):
    return make_user(db, "admin@sandeshaya.lk", role=UserRole.ADMIN, name="Admin")


@pytest.fixture
def editor(db):
    return make_user(db, "editor1@sandeshaya.lk", name="Editor 1")


def last_email(to: str) -> dict:
    return [m for m in mailer.sent_messages if m["to"] == to][-1]


def code_from_email(to: str) -> str:
    return re.search(r"\b(\d{6})\b", last_email(to)["body"]).group(1)


def token_from_email(to: str) -> str:
    return re.search(r"token=([\w-]+)", last_email(to)["body"]).group(1)


def sign_in(client, email, password=PASSWORD) -> dict:
    """Full two-step login; returns Authorization headers."""
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200, res.text
    challenge_id = res.json()["challengeId"]
    res = client.post(
        "/api/v1/auth/verify",
        json={"challengeId": challenge_id, "code": code_from_email(email)},
    )
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['token']}"}
