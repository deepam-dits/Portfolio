"""Tells the frontend whether to show the maintenance screen (MAINTENANCE in .env)."""
from fastapi import APIRouter, Depends

from app.config import Settings, get_settings

router = APIRouter()


@router.get("/status")
def status(s: Settings = Depends(get_settings)) -> dict:
    return {"maintenance": s.maintenance, "back_by": s.maintenance_back_by or None}
