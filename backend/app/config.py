"""All settings come from environment variables (the .env file next to docker-compose.yml).
Nothing secret is hardcoded here."""
import os
from dataclasses import dataclass, field
from pathlib import Path


def _load_dotenv() -> None:
    """For runs outside Docker: read the project's .env (Docker passes it via env_file instead).
    Values already set in the environment always win."""
    for path in (Path.cwd() / ".env", Path(__file__).resolve().parents[2] / ".env"):
        if not path.is_file():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))
        return


_load_dotenv()


def _bool(name: str, default: bool = False) -> bool:
    return os.getenv(name, str(default)).strip().lower() in {"1", "true", "yes", "on"}


def _int(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, default))
    except ValueError:
        return default


def _list(name: str) -> list[str]:
    return [v.strip() for v in os.getenv(name, "").split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    app_env: str = field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    log_level: str = field(default_factory=lambda: os.getenv("LOG_LEVEL", "INFO").upper())

    # maintenance screen
    maintenance: bool = field(default_factory=lambda: _bool("MAINTENANCE"))
    maintenance_back_by: str = field(default_factory=lambda: os.getenv("MAINTENANCE_BACK_BY", "").strip())

    # email (Gmail SMTP with an App Password by default)
    smtp_host: str = field(default_factory=lambda: os.getenv("SMTP_HOST", "smtp.gmail.com"))
    smtp_port: int = field(default_factory=lambda: _int("SMTP_PORT", 587))
    smtp_user: str = field(default_factory=lambda: os.getenv("SMTP_USER", ""))
    smtp_password: str = field(default_factory=lambda: os.getenv("SMTP_PASSWORD", ""))
    mail_to: str = field(default_factory=lambda: os.getenv("MAIL_TO", ""))
    mail_from_name: str = field(default_factory=lambda: os.getenv("MAIL_FROM_NAME", "Portfolio"))
    mail_dry_run: bool = field(default_factory=lambda: _bool("MAIL_DRY_RUN"))
    send_confirmation: bool = field(default_factory=lambda: _bool("MAIL_SEND_CONFIRMATION", True))

    # spam protection
    rate_limit_count: int = field(default_factory=lambda: _int("RATE_LIMIT_COUNT", 3))
    rate_limit_window: int = field(default_factory=lambda: _int("RATE_LIMIT_WINDOW_SECONDS", 600))
    # refuse tickets whose email domain can't receive mail (DNS lookup), e.g. typos like gmial.con
    check_email_domain: bool = field(default_factory=lambda: _bool("CHECK_EMAIL_DOMAIN", True))
    # also ask that domain's mail server whether the mailbox exists (port 25, nothing is sent)
    check_email_mailbox: bool = field(default_factory=lambda: _bool("CHECK_EMAIL_MAILBOX", True))

    # only needed when the frontend runs on another origin (e.g. Vite dev server without proxy)
    cors_origins: list[str] = field(default_factory=lambda: _list("CORS_ORIGINS"))

    @property
    def email_configured(self) -> bool:
        return bool(self.smtp_user and self.smtp_password and self.mail_to)


def get_settings() -> Settings:
    return Settings()
