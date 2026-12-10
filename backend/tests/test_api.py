import asyncio
import os

import pytest

os.environ["MONGODB_URI"] = ""  # always test against the in-memory store

from fastapi.testclient import TestClient  # noqa: E402

from app.core.config import settings  # noqa: E402
from app.main import app  # noqa: E402
from app.services.ai_engine import zone_threshold  # noqa: E402
from app.services.telemetry_engine import telemetry_tick  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def auth(client, email, password):
    r = client.post("/api/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_public_areas(client):
    areas = client.get("/api/public/areas").json()["areas"]
    assert len(areas) == 7


def test_registration_cannot_grant_staff_role(client):
    r = client.post("/api/auth/register", json={
        "name": "Mallory", "email": "mallory@example.com",
        "password": "secret123", "role": "admin",
    })
    assert r.json()["user"]["role"] == "citizen"


def test_citizen_cannot_open_admin_routes(client):
    headers = auth(client, settings.CITIZEN_EMAIL, settings.CITIZEN_PASSWORD)
    assert client.get("/api/admin/users", headers=headers).status_code == 403


def test_scenario_creates_alert(client):
    headers = auth(client, settings.ADMIN_EMAIL, settings.ADMIN_PASSWORD)
    alert_id = client.post("/api/admin/demo/night_music", headers=headers).json()["alert_id"]
    r = client.get(f"/api/authority/alerts/{alert_id}", headers=headers)
    assert r.json()["status"] == "Detected"


def test_silence_zone_uses_its_own_noise_limit():
    assert zone_threshold("Silence Zone") == 50


def test_trend_history_is_hourly(client):
    before = client.get("/api/public/areas/oak-residency").json()["trend"]
    asyncio.run(telemetry_tick())
    after = client.get("/api/public/areas/oak-residency").json()["trend"]
    assert len(after) == 24
    assert [p["t"] for p in after] == [p["t"] for p in before]


def test_area_cards_include_status(client):
    for area in client.get("/api/public/areas").json()["areas"]:
        assert area["status"] in ("green", "yellow", "red")
