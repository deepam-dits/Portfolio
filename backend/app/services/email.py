"""Sends the two ticket emails through SMTP (Gmail + App Password by default).

1. the ticket to you (MAIL_TO), with Reply-To set to the visitor
2. a confirmation to the visitor

With MAIL_DRY_RUN=true nothing is sent; the emails are written to the log instead."""
import logging
import smtplib
import ssl
from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr, make_msgid
from html import escape
from pathlib import Path
from string import Template

from app.config import Settings
from app.models.ticket import TicketIn

log = logging.getLogger("email")
TEMPLATES = Path(__file__).resolve().parent.parent / "templates"


class EmailNotConfigured(RuntimeError):
    pass


def _render(template: str, **values: str) -> str:
    return Template((TEMPLATES / template).read_text(encoding="utf-8")).safe_substitute(values)


def build_messages(t: TicketIn, ticket_id: str, s: Settings) -> list[EmailMessage]:
    when = datetime.now().strftime("%d %b %Y, %H:%M")
    level = t.priority.split(" ")[0]
    safe = {
        "ticket_id": ticket_id, "name": escape(t.name), "email": escape(str(t.email)),
        "phone": escape(t.phone), "priority": escape(t.priority), "when": when,
        "message": escape(t.message).replace("\n", "<br>"),
    }
    plain = (f"Ticket {ticket_id} · {t.priority}\n\nName: {t.name}\nEmail: {t.email}\n"
             f"Phone: {t.phone}\nWhen: {when}\n\n{t.message}\n")
    sender = formataddr((s.mail_from_name, s.smtp_user))

    to_me = EmailMessage()
    to_me["Subject"] = f"[{level}] New ticket {ticket_id} from {t.name}"
    to_me["From"] = sender
    to_me["To"] = s.mail_to
    to_me["Reply-To"] = formataddr((t.name, str(t.email)))
    to_me["Message-ID"] = make_msgid()
    to_me.set_content(plain)
    to_me.add_alternative(_render("ticket_to_owner.html", **safe), subtype="html")
    messages = [to_me]

    if s.send_confirmation:
        to_them = EmailMessage()
        to_them["Subject"] = f"Ticket {ticket_id} received · deepam@prod"
        to_them["From"] = sender
        to_them["To"] = formataddr((t.name, str(t.email)))
        to_them["Reply-To"] = s.mail_to
        to_them["Message-ID"] = make_msgid()
        to_them.set_content(f"Hi {t.name},\n\nYour ticket {ticket_id} is in the queue. "
                            f"I'll reply within 24 hours.\n\nWhat you sent:\n\n{plain}")
        to_them.add_alternative(_render("ticket_confirmation.html", **safe), subtype="html")
        messages.append(to_them)
    return messages


def send_ticket(t: TicketIn, ticket_id: str, s: Settings) -> None:
    messages = build_messages(t, ticket_id, s)
    if s.mail_dry_run:
        for m in messages:
            log.info("DRY RUN email to=%s subject=%s", m["To"], m["Subject"])
        return
    if not s.email_configured:
        raise EmailNotConfigured("SMTP_USER, SMTP_PASSWORD and MAIL_TO must be set in .env")
    context = ssl.create_default_context()
    with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=20) as smtp:
        smtp.starttls(context=context)
        smtp.login(s.smtp_user, s.smtp_password)
        for m in messages:
            smtp.send_message(m)
    log.info("ticket %s emailed (%d message(s))", ticket_id, len(messages))
