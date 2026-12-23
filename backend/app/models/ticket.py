"""Shape and validation of a contact ticket sent by the 'Open a ticket' form."""
import re
from typing import Literal

from pydantic import BaseModel, EmailStr, Field, field_validator

Priority = Literal["P1 · Hiring for a role", "P2 · Freelance / project work", "P3 · Just saying hi"]
PHONE = re.compile(r"^\+\d{1,4} \d{6,15}$")


class TicketIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(max_length=25)
    priority: Priority
    message: str = Field(min_length=1, max_length=4000)
    website: str = ""  # honeypot: real visitors never see or fill this

    @field_validator("name", "message", "phone")
    @classmethod
    def strip(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be empty")
        return v

    @field_validator("phone")
    @classmethod
    def phone_format(cls, v: str) -> str:
        if not PHONE.match(v):
            raise ValueError("expected a country code and 6-15 digits, e.g. '+91 9876543210'")
        return v


class TicketOut(BaseModel):
    ok: bool
    ticket_id: str | None = None
    detail: str | None = None
    field: str | None = None  # which form field caused the error, e.g. "email"
