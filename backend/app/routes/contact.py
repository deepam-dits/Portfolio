"""POST /api/contact - receives a ticket from the 'Open a ticket' form and emails it."""
import logging
import secrets
from datetime import datetime

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from app.config import Settings, get_settings
from app.models.ticket import TicketIn, TicketOut
from app.services.email import EmailNotConfigured, send_ticket
from app.services.email_check import email_problem
from app.services.rate_limit import RateLimiter

router = APIRouter()
log = logging.getLogger("contact")
_limiter: RateLimiter | None = None


def limiter(s: Settings = Depends(get_settings)) -> RateLimiter:
    global _limiter
    if _limiter is None:
        _limiter = RateLimiter(s.rate_limit_count, s.rate_limit_window)
    return _limiter


def client_ip(request: Request) -> str:
    # nginx sets X-Real-IP to the address that actually connected and overwrites any value the
    # visitor sends. X-Forwarded-For isn't used: its first entry is whatever the visitor typed,
    # so a fake value there would give every request a fresh rate limit.
    real = request.headers.get("x-real-ip", "").strip()
    return real or (request.client.host if request.client else "unknown")


def new_ticket_id() -> str:
    return f"DPM-{datetime.now():%Y%m%d}-{secrets.randbelow(9000) + 1000}"


@router.post("/contact", response_model=TicketOut)
def contact(ticket: TicketIn, request: Request, s: Settings = Depends(get_settings),
            rl: RateLimiter = Depends(limiter)):
    if ticket.website:  # honeypot filled in: a bot. Pretend it worked, send nothing.
        log.info("honeypot triggered, ticket dropped")
        return TicketOut(ok=True, ticket_id=new_ticket_id())
    if not rl.allow(client_ip(request)):
        return JSONResponse(status_code=429, content={"ok": False, "detail": "Too many attempts. Please try again in a few minutes."})
    if s.check_email_domain:
        problem = email_problem(str(ticket.email), s.smtp_user, check_mailbox=s.check_email_mailbox)
        if problem:  # nothing is sent; the form marks the email field
            return JSONResponse(status_code=422, content={"ok": False, "field": "email", "detail": problem})

    ticket_id = new_ticket_id()
    try:
        send_ticket(ticket, ticket_id, s)
    except EmailNotConfigured as e:
        log.error("email not configured: %s", e)
        return JSONResponse(status_code=503, content={"ok": False, "detail": "Email is not set up yet."})
    except Exception:  # SMTP down, wrong password, ...
        log.exception("sending ticket %s failed", ticket_id)
        return JSONResponse(status_code=502, content={"ok": False, "detail": "Couldn't send the email."})
    return TicketOut(ok=True, ticket_id=ticket_id)
