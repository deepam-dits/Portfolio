"""Checks the visitor's email address before a ticket is sent, so a typo or a made-up
address gets an error on the form instead of a "Ticket sent" that goes nowhere.

1. Domain: the domain must have mail servers in DNS (catches name@gmial.con, made-up domains).
2. Mailbox: ask the domain's mail server, without sending anything, whether the mailbox
   exists (catches dfh@gmail.com). Only a clear "no such mailbox" answer refuses the ticket.
   Anything else (accepted, busy, port 25 blocked, timeout) lets it through, so a real
   visitor is never lost. Some providers accept every address and bounce later; those
   addresses can't be checked this way."""
import logging
import smtplib
import socket
import ssl
import time
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeout

from email_validator import EmailNotValidError, validate_email

log = logging.getLogger("email_check")

DNS_TIMEOUT_SECONDS = 3
MAILBOX_CHECK_SECONDS = 5      # the whole mailbox check, however slow the other server is
SMTP_STEP_SECONDS = 4          # each step of the conversation with the other server
PORT25_RETRY_SECONDS = 15 * 60  # after port 25 can't be reached, skip the check for a while

NO_MAILBOX = ("5.1.1", "does not exist", "no such user", "user unknown", "unknown user",
              "mailbox not found", "recipient not found", "mailbox unavailable")

_pool = ThreadPoolExecutor(max_workers=2, thread_name_prefix="mailbox-check")
_port25_blocked_until = 0.0


def email_problem(email: str, sender: str, check_mailbox: bool = True) -> str | None:
    """None when the address can receive the ticket, otherwise a short message for the visitor."""
    domain = email.rsplit("@", 1)[-1]
    try:
        info = validate_email(email, check_deliverability=True, timeout=DNS_TIMEOUT_SECONDS)
    except EmailNotValidError as e:
        log.info("ticket refused: email domain %s can't receive mail (%s)", domain, e)
        return f"Ticket not sent: {domain} can't receive email. Check the address."

    mx_hosts = [host for _, host in (getattr(info, "mx", None) or [])]
    if check_mailbox and mx_hosts and mailbox_missing(info.normalized, mx_hosts[0], sender):
        return "Ticket not sent: this email address doesn't exist. Check the address."
    return None


def mailbox_missing(email: str, mx_host: str, sender: str) -> bool:
    """True only when the mail server clearly says the mailbox doesn't exist."""
    if time.monotonic() < _port25_blocked_until:
        return False
    try:
        code, reply = _pool.submit(_ask_mail_server, email, mx_host, sender).result(timeout=MAILBOX_CHECK_SECONDS)
    except FutureTimeout:
        log.info("mailbox check skipped: %s took too long", mx_host)
        return False
    except Exception as e:  # connection or protocol trouble: never block a visitor because of it
        log.info("mailbox check skipped: %s (%s)", mx_host, type(e).__name__)
        return False
    if code is None:
        return False
    missing = says_no_such_mailbox(code, reply)
    log.info("mailbox check at %s: %s %s", email.rsplit("@", 1)[-1], code, "missing" if missing else "ok")
    return missing


def says_no_such_mailbox(code: int, reply: str) -> bool:
    """A permanent 'no such mailbox' answer, not a policy block (5.7.x) or a temporary error."""
    text = reply.lower()
    return code in (550, 551, 553) and "5.7." not in text and any(p in text for p in NO_MAILBOX)


def _ask_mail_server(email: str, mx_host: str, sender: str) -> tuple[int | None, str]:
    """Talks to the domain's mail server up to RCPT TO, then stops: nothing is sent."""
    global _port25_blocked_until
    try:
        smtp = smtplib.SMTP(mx_host, 25, timeout=SMTP_STEP_SECONDS, local_hostname=socket.getfqdn())
    except OSError as e:  # port 25 is often blocked by ISPs and cloud hosts
        _port25_blocked_until = time.monotonic() + PORT25_RETRY_SECONDS
        log.warning("mailbox check off for %d min: can't reach port 25 (%s)", PORT25_RETRY_SECONDS // 60, type(e).__name__)
        return None, ""
    with smtp:
        smtp.ehlo()
        if smtp.has_extn("starttls"):
            smtp.starttls(context=ssl.create_default_context())
            smtp.ehlo()
        smtp.mail(sender)
        code, reply = smtp.rcpt(email)
        try:
            smtp.rset()
        except smtplib.SMTPException:
            pass  # the answer is already in; a server that hangs up here doesn't matter
    return code, reply.decode(errors="replace")
