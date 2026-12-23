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
    monkeypatch.setenv("CHECK_EMAIL_DOMAIN", "false")  # no DNS in tests; example.com accepts no mail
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


def test_bad_email_address_is_refused(monkeypatch):
    sent = []
    monkeypatch.setenv("CHECK_EMAIL_DOMAIN", "true")
    monkeypatch.setattr(contact_route, "email_problem", lambda *a, **k: "Ticket not sent: gmial.con can't receive email.")
    monkeypatch.setattr(contact_route, "send_ticket", lambda *a: sent.append(a))
    r = client.post("/api/contact", json={**GOOD, "email": "asha@gmial.con"})
    assert r.status_code == 422
    assert r.json() == {"ok": False, "field": "email", "detail": "Ticket not sent: gmial.con can't receive email."}
    assert sent == []


def test_good_email_address_is_sent(monkeypatch):
    monkeypatch.setenv("CHECK_EMAIL_DOMAIN", "true")
    monkeypatch.setattr(contact_route, "email_problem", lambda *a, **k: None)
    r = client.post("/api/contact", json=GOOD)
    assert r.status_code == 200 and r.json()["ok"] is True


def test_email_problem_messages(monkeypatch):
    from types import SimpleNamespace

    import app.services.email_check as check
    from email_validator import EmailUndeliverableError

    def no_mail(*a, **k):
        raise EmailUndeliverableError("The domain name gmial.con does not exist.")
    monkeypatch.setattr(check, "validate_email", no_mail)
    assert check.email_problem("asha@gmial.con", "me@x") == "Ticket not sent: gmial.con can't receive email. Check the address."

    found = SimpleNamespace(normalized="dfh@gmail.com", mx=[(5, "gmail-smtp-in.l.google.com")])
    monkeypatch.setattr(check, "validate_email", lambda *a, **k: found)
    monkeypatch.setattr(check, "mailbox_missing", lambda *a: True)
    assert check.email_problem("dfh@gmail.com", "me@x") == "Ticket not sent: this email address doesn't exist. Check the address."
    assert check.email_problem("dfh@gmail.com", "me@x", check_mailbox=False) is None
    monkeypatch.setattr(check, "mailbox_missing", lambda *a: False)
    assert check.email_problem("asha@gmail.com", "me@x") is None


@pytest.mark.parametrize("code,reply,missing", [
    (550, "5.1.1 The email account that you tried to reach does not exist.", True),   # Gmail
    (550, "5.5.0 Requested action not taken: mailbox unavailable", True),             # Outlook.com
    (250, "2.1.5 OK", False),                                                         # mailbox exists
    (550, "5.7.1 Service unavailable, client host blocked using Spamhaus", False),    # policy block, not the visitor's fault
    (450, "4.2.1 The user you are trying to contact is receiving mail too quickly", False),  # temporary
])
def test_mail_server_answers(code, reply, missing):
    from app.services.email_check import says_no_such_mailbox
    assert says_no_such_mailbox(code, reply) is missing


def test_mailbox_check_never_blocks_on_trouble(monkeypatch):
    import app.services.email_check as check

    def refused(*a):
        raise ConnectionRefusedError()
    monkeypatch.setattr(check, "_ask_mail_server", refused)
    assert check.mailbox_missing("asha@gmail.com", "mx.example", "me@x") is False


def test_honeypot_sends_nothing(monkeypatch):
    called = []
    monkeypatch.setattr(contact_route, "send_ticket", lambda *a: called.append(a))
    r = client.post("/api/contact", json={**GOOD, "website": "http://spam"})
    assert r.json()["ok"] is True and called == []


def test_rate_limit():
    replies = [client.post("/api/contact", json=GOOD) for _ in range(4)]
    assert [r.status_code for r in replies] == [200, 200, 200, 429]
    assert replies[-1].json() == {"ok": False, "detail": "Too many attempts. Please try again in a few minutes."}


def test_rate_limit_ignores_faked_forwarded_for():
    # a visitor can put anything in X-Forwarded-For; it must not give them a fresh limit
    codes = [client.post("/api/contact", json=GOOD, headers={"X-Real-IP": "203.0.113.7",
                                                           "X-Forwarded-For": f"10.0.0.{i}"}).status_code
             for i in range(4)]
    assert codes == [200, 200, 200, 429]


def test_rate_limit_is_per_visitor():
    for _ in range(3):
        client.post("/api/contact", json=GOOD, headers={"X-Real-IP": "203.0.113.7"})
    assert client.post("/api/contact", json=GOOD, headers={"X-Real-IP": "203.0.113.7"}).status_code == 429
    assert client.post("/api/contact", json=GOOD, headers={"X-Real-IP": "198.51.100.9"}).status_code == 200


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
