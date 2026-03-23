"""AI health-check API endpoints."""

from fastapi import APIRouter, Depends

from app.config import Settings
from app.dependencies import get_config
from app.services.suggestion_service import get_ai_provider

router = APIRouter()


@router.get("/model-status")
async def model_status(
    settings: Settings = Depends(get_config),
) -> dict:
    provider = get_ai_provider(settings)
    health = await provider.health_check()
    return {
        "model_name": health.get("models", settings.vllm_model_name),
        "provider": health.get("provider", settings.ai_provider),
        "is_available": health.get("status") == "healthy",
        "status": health.get("status", "unknown"),
        "error": health.get("error"),
    }
