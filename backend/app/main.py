"""Portfolio API. One backend shared by every screen; nginx forwards /api/* here."""
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routes import contact, health, status

settings = get_settings()
logging.basicConfig(level=settings.log_level, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

app = FastAPI(title="Portfolio API", version="1.0.0",
              docs_url="/api/docs" if settings.app_env != "production" else None,
              openapi_url="/api/openapi.json" if settings.app_env != "production" else None)

if settings.cors_origins:
    app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins,
                       allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

for r in (health.router, status.router, contact.router):
    app.include_router(r, prefix="/api")

logging.getLogger("startup").info(
    "env=%s maintenance=%s email=%s", settings.app_env, settings.maintenance,
    "dry-run" if settings.mail_dry_run else ("configured" if settings.email_configured else "NOT configured"))
