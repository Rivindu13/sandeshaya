from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import select, update

from app.models.audit import AuditEvent
from app.models.ticker import TickerItem
from tests.conftest import make_user, sign_in

CMS = "/api/v1/cms/ticker"
PUBLIC = "/api/v1/ticker"


@pytest.fixture
def admin_h(client, admin):
    return sign_in(client, "admin@sandeshaya.lk")


def add(client, headers, text="විශේෂ නිවේදනය: හෙට වැසි අපේක්ෂා කෙරේ.", **extra):
    res = client.post(CMS, headers=headers, json={"text": text, **extra})
    assert res.status_code == 201, res.text
    return res.json()


def soon(**delta) -> str:
    return (datetime.now(timezone.utc) + timedelta(**delta)).isoformat()


def test_live_alerts_show_highest_priority_first(client, admin_h):
    normal = add(client, admin_h, "Normal alert first", priority=0)
    urgent = add(client, admin_h, "Urgent alert second", priority=2)
    high = add(client, admin_h, "High alert third", priority=1)
    newer_urgent = add(client, admin_h, "Newer urgent alert", priority=2)

    shown = [i["id"] for i in client.get(PUBLIC).json()]
    assert shown == [newer_urgent["id"], urgent["id"], high["id"], normal["id"]]


def test_paused_and_expired_alerts_are_hidden(client, admin_h, db):
    live = add(client, admin_h, "Still live alert")
    paused = add(client, admin_h, "Paused alert here")
    expiring = add(client, admin_h, "Expiring alert here", expiresAt=soon(hours=1))

    client.patch(f"{CMS}/{paused['id']}", headers=admin_h, json={"isActive": False})
    # Time passes: the expiry is now in the past.
    db.execute(update(TickerItem).where(TickerItem.id == expiring["id"])
               .values(expires_at=datetime.now(timezone.utc) - timedelta(minutes=1)))
    db.commit()

    assert [i["id"] for i in client.get(PUBLIC).json()] == [live["id"]]

    statuses = {i["text"]: i["status"] for i in client.get(CMS, headers=admin_h).json()}
    assert statuses == {
        "Still live alert": "live", "Paused alert here": "paused", "Expiring alert here": "expired",
    }

    resumed = client.patch(f"{CMS}/{paused['id']}", headers=admin_h, json={"isActive": True}).json()
    assert resumed["status"] == "live"


def test_expiry_must_be_in_the_future_and_can_be_cleared(client, admin_h):
    past = client.post(CMS, headers=admin_h, json={"text": "Too late alert", "expiresAt": soon(minutes=-5)})
    assert past.status_code == 422

    item = add(client, admin_h, "Alert with expiry", expiresAt=soon(hours=6))
    assert item["expiresAt"] is not None
    cleared = client.patch(f"{CMS}/{item['id']}", headers=admin_h, json={"clearExpiry": True}).json()
    assert cleared["expiresAt"] is None


@pytest.mark.parametrize("link", [
    "javascript:alert(1)", "//evil.example/x", "http://insecure.example", "/admin/users",
    "data:text/html,hi", "/article/../admin",
])
def test_unsafe_links_are_refused(client, admin_h, link):
    res = client.post(CMS, headers=admin_h, json={"text": "Alert with a link", "linkUrl": link})
    assert res.status_code == 422


@pytest.mark.parametrize("link", ["/article/budget-2027", "https://www.cbsl.gov.lk/en/press"])
def test_safe_links_are_kept(client, admin_h, link):
    assert add(client, admin_h, "Alert with a link", linkUrl=link)["linkUrl"] == link


def test_text_is_tidied_and_validated(client, admin_h):
    assert add(client, admin_h, "  Too   many    spaces  ")["text"] == "Too many spaces"
    assert client.post(CMS, headers=admin_h, json={"text": "Hi"}).status_code == 422
    assert client.post(CMS, headers=admin_h, json={"text": "x" * 281}).status_code == 422
    assert client.post(CMS, headers=admin_h, json={"text": "Bad priority", "priority": 5}).status_code == 422


def test_permission_needed(client, db, admin_h):
    make_user(db, "writer@sandeshaya.lk", permissions=["articles.write"])
    make_user(db, "desk@sandeshaya.lk", permissions=["ticker.manage"])
    writer = sign_in(client, "writer@sandeshaya.lk")
    desk = sign_in(client, "desk@sandeshaya.lk")

    assert client.post(CMS, headers=writer, json={"text": "Not allowed alert"}).status_code == 403
    assert client.get(CMS, headers=writer).status_code == 403
    assert client.post(CMS, headers=desk, json={"text": "Allowed alert here"}).status_code == 201
    assert client.post(CMS, json={"text": "Signed out alert"}).status_code == 401
    assert client.get(PUBLIC).status_code == 200  # readers need no sign-in


def test_every_change_is_audited(client, admin_h, db):
    item = add(client, admin_h, "Audited alert text", priority=1)
    client.patch(f"{CMS}/{item['id']}", headers=admin_h, json={"isActive": False})
    client.patch(f"{CMS}/{item['id']}", headers=admin_h, json={"isActive": True, "priority": 2})
    assert client.delete(f"{CMS}/{item['id']}", headers=admin_h).status_code == 204
    assert client.delete(f"{CMS}/{item['id']}", headers=admin_h).status_code == 404

    events = db.scalars(select(AuditEvent).where(AuditEvent.action.startswith("ticker."))
                        .order_by(AuditEvent.created_at)).all()
    assert [e.action for e in events] == [
        "ticker.create", "ticker.pause", "ticker.resume", "ticker.update", "ticker.delete",
    ]
    assert all(e.entity_id == item["id"] and e.user_id is not None for e in events)
    assert events[3].details["priority"] == "urgent"
    assert events[-1].details["text"] == "Audited alert text"


def test_at_most_ten_alerts_are_shown(client, admin_h):
    for n in range(12):
        add(client, admin_h, f"Alert number {n:02d}")
    assert len(client.get(PUBLIC).json()) == 10
