"""AI health-check API endpoints."""

from fastapi import APIRouter, Depends

from app.config import Settings
from app.dependencies import get_config
from app.services.suggestion_service import get_ai_provider

router = APIRouter()


@router.get("/model-status")
async def model_status(
    settings: Settings = Depends(get_config),
) -> dict[str, str]:
    provider = get_ai_provider(settings)
    return await provider.health_check()
