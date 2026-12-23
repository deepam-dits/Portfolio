import pytest
from fastapi.testclient import TestClient

import app.routes.contact as contact_route
from app.config import get_settings
from app.main import app

GOOD = {"name": "Asha", "email": "asha@example.com", "phone": "+91 9876543210",
        "priority": "P1 · Hiring for a role", "message": "We need a DevOps engineer.", "website": ""}


@pytest.fixture(autouse=True)
def env(monkeypatch):
    monkeypatch.setenv("MAIL_DRY_RUN", "true")
    monkeypatch.setenv("MAIL_TO", "me@example.com")
    monkeypatch.setenv("SMTP_USER", "me@example.com")
    monkeypatch.setenv("RATE_LIMIT_COUNT", "3")
    contact_route._limiter = None
    yield
    contact_route._limiter = None


client = TestClient(app)


def test_health():
    assert client.get("/api/healthz").json() == {"status": "ok"}


def test_status_default_off(monkeypatch):
    monkeypatch.delenv("MAINTENANCE", raising=False)
    assert client.get("/api/status").json() == {"maintenance": False, "back_by": None}


def test_status_on(monkeypatch):
    monkeypatch.setenv("MAINTENANCE", "true")
    monkeypatch.setenv("MAINTENANCE_BACK_BY", "18:30")
    assert client.get("/api/status").json() == {"maintenance": True, "back_by": "18:30"}


def test_contact_ok():
    r = client.post("/api/contact", json=GOOD)
    assert r.status_code == 200 and r.json()["ok"] is True
    assert r.json()["ticket_id"].startswith("DPM-")


@pytest.mark.parametrize("field,value", [("email", "not-an-email"), ("phone", "12345"),
                                         ("priority", "P9"), ("message", "   "), ("name", "")])
def test_contact_rejects_bad_input(field, value):
    assert client.post("/api/contact", json={**GOOD, field: value}).status_code == 422


def test_honeypot_sends_nothing(monkeypatch):
    called = []
    monkeypatch.setattr(contact_route, "send_ticket", lambda *a: called.append(a))
    r = client.post("/api/contact", json={**GOOD, "website": "http://spam"})
    assert r.json()["ok"] is True and called == []


def test_rate_limit():
    codes = [client.post("/api/contact", json=GOOD).status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]


def test_not_configured(monkeypatch):
    monkeypatch.setenv("MAIL_DRY_RUN", "false")
    monkeypatch.setenv("SMTP_PASSWORD", "")
    r = client.post("/api/contact", json=GOOD)
    assert r.status_code == 503 and r.json()["ok"] is False


def test_messages_built():
    from app.models.ticket import TicketIn
    from app.services.email import build_messages
    msgs = build_messages(TicketIn(**{**GOOD, "message": "<script>x</script>"}), "DPM-1", get_settings())
    assert len(msgs) == 2
    assert msgs[0]["Reply-To"].endswith("<asha@example.com>")
    html = msgs[0].get_body(("html",)).get_content()
    assert "&lt;script&gt;" in html and "<script>" not in html
