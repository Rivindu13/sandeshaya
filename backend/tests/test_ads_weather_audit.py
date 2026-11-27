from datetime import datetime, timedelta, timezone

import httpx
import pytest
from sqlalchemy import select

from app.main import app
from app.models.ad import Ad
from app.services import weather as weather_module
from app.services.weather import WeatherService, get_weather_service
from tests.conftest import make_user, sign_in
from tests.test_media import image_bytes, upload

CMS = "/api/v1/cms/ads"
READER = {"X-Reader-Id": "reader-aaaaaaaaaaaaaaaaaaaaaaaa"}


@pytest.fixture
def admin_h(client, admin):
    return sign_in(client, "admin@sandeshaya.lk")


def campaign(**overrides):
    return {
        "title": "Commercial Bank Digital Banking",
        "destinationUrl": "https://example.com/bank",
        "imageUrl": "https://cdn.example.com/banner.jpg",
        **overrides,
    }


def when(**delta) -> str:
    return (datetime.now(timezone.utc) + timedelta(**delta)).isoformat()


# --- Ads ---------------------------------------------------------------------

def test_one_campaign_per_placement_shown_to_readers(client, admin_h):
    created = client.put(f"{CMS}/header", headers=admin_h, json=campaign())
    assert created.status_code == 200, created.text
    assert created.json()["status"] == "live"

    replaced = client.put(f"{CMS}/header", headers=admin_h, json=campaign(title="Another sponsor"))
    assert replaced.json()["id"] == created.json()["id"]  # same placement, replaced

    live = client.get("/api/v1/ads").json()
    assert [(a["slot"], a["title"]) for a in live] == [("header", "Another sponsor")]


def test_schedule_and_pause_decide_what_shows(client, admin_h):
    client.put(f"{CMS}/sidebar", headers=admin_h, json=campaign(startsAt=when(days=1)))
    client.put(f"{CMS}/footer", headers=admin_h, json=campaign(startsAt=when(days=-2), endsAt=when(days=-1)))
    client.put(f"{CMS}/popup", headers=admin_h, json=campaign())
    client.patch(f"{CMS}/popup", headers=admin_h, json={"isActive": False})
    client.put(f"{CMS}/in-feed", headers=admin_h, json=campaign(endsAt=when(days=7)))

    assert [a["slot"] for a in client.get("/api/v1/ads").json()] == ["in-feed"]
    statuses = {a["slot"]: a["status"] for a in client.get(CMS, headers=admin_h).json()}
    assert statuses == {"sidebar": "scheduled", "footer": "ended", "popup": "paused", "in-feed": "live"}


@pytest.mark.parametrize("bad", [
    {"destinationUrl": "javascript:alert(1)"},
    {"destinationUrl": "http://plain.example"},
    {"imageUrl": "http://plain.example/b.jpg"},
    {"imageUrl": None},
    {"startsAt": when(days=2), "endsAt": when(days=1)},
])
def test_bad_campaigns_are_refused(client, admin_h, bad):
    assert client.put(f"{CMS}/header", headers=admin_h, json=campaign(**bad)).status_code == 422


def test_unknown_placement_is_refused(client, admin_h):
    assert client.put(f"{CMS}/somewhere", headers=admin_h, json=campaign()).status_code == 422


def test_uploaded_banner_is_used_and_kept_from_deletion(client, admin_h):
    banner = upload(client, admin_h, image_bytes(size=(970, 250))).json()
    res = client.put(f"{CMS}/header", headers=admin_h,
                     json=campaign(imageUrl=None, imageObjectKey=banner["objectKey"]))
    assert res.json()["imageUrl"] == banner["url"]
    assert client.delete(f"/api/v1/cms/media/{banner['id']}", headers=admin_h).status_code == 409

    fake = campaign(imageUrl=None, imageObjectKey="uploads/00000000-0000-0000-0000-000000000000")
    assert client.put(f"{CMS}/sidebar", headers=admin_h, json=fake).status_code == 422


def test_impressions_and_clicks_count_once_per_browser(client, admin_h):
    ad = client.put(f"{CMS}/header", headers=admin_h, json=campaign()).json()
    for _ in range(3):
        client.post(f"/api/v1/ads/{ad['id']}/impression", headers=READER)
        click = client.post(f"/api/v1/ads/{ad['id']}/click", headers=READER)
    assert click.json() == {"destinationUrl": "https://example.com/bank"}
    client.post(f"/api/v1/ads/{ad['id']}/impression",
                headers={"X-Reader-Id": "reader-bbbbbbbbbbbbbbbbbbbbbbbb"})

    stats = client.get(CMS, headers=admin_h).json()[0]
    assert (stats["impressions"], stats["clicks"]) == (2, 1)


def test_paused_ads_cannot_be_clicked_or_counted(client, admin_h):
    ad = client.put(f"{CMS}/header", headers=admin_h, json=campaign()).json()
    client.patch(f"{CMS}/header", headers=admin_h, json={"isActive": False})
    assert client.post(f"/api/v1/ads/{ad['id']}/click", headers=READER).status_code == 404
    assert client.post(f"/api/v1/ads/{ad['id']}/impression", headers=READER).status_code == 404


def test_new_campaign_in_a_placement_starts_fresh_stats(client, admin_h, db):
    ad = client.put(f"{CMS}/header", headers=admin_h, json=campaign()).json()
    client.post(f"/api/v1/ads/{ad['id']}/click", headers=READER)
    same = client.put(f"{CMS}/header", headers=admin_h, json=campaign(title="Renamed only")).json()
    assert same["clicks"] == 1
    other = client.put(f"{CMS}/header", headers=admin_h,
                       json=campaign(destinationUrl="https://other.example")).json()
    assert other["clicks"] == 0


def test_ads_need_permission(client, db, admin_h):
    make_user(db, "writer@sandeshaya.lk", permissions=["articles.write"])
    writer = sign_in(client, "writer@sandeshaya.lk")
    assert client.put(f"{CMS}/header", headers=writer, json=campaign()).status_code == 403
    assert client.get(CMS).status_code == 401
    client.put(f"{CMS}/header", headers=admin_h, json=campaign())
    assert client.delete(f"{CMS}/header", headers=admin_h).status_code == 204
    assert db.scalar(select(Ad)) is None


# --- Weather -----------------------------------------------------------------

def fake_open_meteo(handler):
    return WeatherService(client=httpx.Client(transport=httpx.MockTransport(handler)))


GOOD = {"current": {"temperature_2m": 29.6, "relative_humidity_2m": 81, "weather_code": 63}}


def test_weather_reads_colombo_and_translates_conditions(client):
    seen = []

    def handler(request: httpx.Request):
        seen.append(request.url.params)
        return httpx.Response(200, json=GOOD)

    service = fake_open_meteo(handler)
    app.dependency_overrides[get_weather_service] = lambda: service
    try:
        body = client.get("/api/v1/weather").json()
        client.get("/api/v1/weather")  # second request is served from the cache
    finally:
        app.dependency_overrides.clear()

    assert body["temperatureC"] == 30 and body["humidity"] == 81
    assert body["condition"] == "Rain" and body["conditionSinhala"] == "වැසි"
    assert body["stale"] is False
    assert len(seen) == 1
    assert seen[0]["latitude"] == "6.9271"


def test_weather_outage_uses_last_reading_then_hides(client, monkeypatch):
    calls = {"n": 0}

    def handler(request):
        calls["n"] += 1
        return httpx.Response(200, json=GOOD) if calls["n"] == 1 else httpx.Response(500)

    clock = {"t": 1000.0}
    monkeypatch.setattr(weather_module.time, "monotonic", lambda: clock["t"])
    service = fake_open_meteo(handler)
    app.dependency_overrides[get_weather_service] = lambda: service
    try:
        assert client.get("/api/v1/weather").json()["stale"] is False
        clock["t"] += 20 * 60  # cache expired, service now failing
        stale = client.get("/api/v1/weather").json()
        assert stale["stale"] is True and stale["temperatureC"] == 30
        clock["t"] += 7 * 60 * 60  # too old to show
        assert client.get("/api/v1/weather").status_code == 503
    finally:
        app.dependency_overrides.clear()


def test_weather_never_fetched_and_service_down_gives_503(client):
    service = fake_open_meteo(lambda r: (_ for _ in ()).throw(httpx.ConnectError("down")))
    app.dependency_overrides[get_weather_service] = lambda: service
    try:
        assert client.get("/api/v1/weather").status_code == 503
    finally:
        app.dependency_overrides.clear()


# --- Activity log --------------------------------------------------------------

def test_activity_log_shows_changes_across_the_cms(client, db, admin_h, editor):
    client.put(f"{CMS}/header", headers=admin_h, json=campaign())
    client.post("/api/v1/cms/ticker", headers=admin_h, json={"text": "Flash alert text"})
    client.patch(f"/api/v1/admin/users/{editor.id}", headers=admin_h, json={
        "name": "Editor One", "email": "editor1@sandeshaya.lk", "permissions": ["ads.manage"],
    })

    entries = client.get("/api/v1/admin/audit", headers=admin_h).json()
    actions = [e["action"] for e in entries]
    assert {"ad.create", "ticker.create", "user.update", "auth.login"} <= set(actions)
    user_change = next(e for e in entries if e["action"] == "user.update")
    assert user_change["userName"] == "Admin"
    assert user_change["details"]["changes"]["name"] == {"from": "Editor 1", "to": "Editor One"}
    assert [e["at"] for e in entries] == sorted([e["at"] for e in entries], reverse=True)

    only_ads = client.get("/api/v1/admin/audit?area=ad", headers=admin_h).json()
    assert [e["action"] for e in only_ads] == ["ad.create"]
    assert only_ads[0]["subject"] == "Commercial Bank Digital Banking"


def test_activity_log_is_admin_only(client, editor):
    editor_h = sign_in(client, "editor1@sandeshaya.lk")
    assert client.get("/api/v1/admin/audit", headers=editor_h).status_code == 403
