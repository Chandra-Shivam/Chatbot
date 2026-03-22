from fastapi import APIRouter
from app.api import conversations, messages, suggestions, tone_profiles, settings, ai, websocket

api_router = APIRouter()

api_router.include_router(conversations.router, prefix="/conversations", tags=["Conversations"])
api_router.include_router(messages.router, prefix="/conversations", tags=["Messages"])
api_router.include_router(suggestions.router, prefix="/suggestions", tags=["Suggestions"])
api_router.include_router(tone_profiles.router, prefix="/tone-profiles", tags=["Tone Profiles"])
api_router.include_router(settings.router, prefix="/settings", tags=["Settings"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(websocket.router, tags=["WebSocket"])
