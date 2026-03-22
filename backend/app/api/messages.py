"""Message API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, Query, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import Settings
from app.dependencies import get_config, get_db
from app.schemas.message import MessageCreate, MessageResponse, ScreenshotUploadResponse
from app.schemas.suggestion import SuggestionResponse
from app.services import message_service, suggestion_service

router = APIRouter()


@router.get("/{conversation_id}/messages", response_model=list[MessageResponse])
async def get_messages(
    conversation_id: UUID,
    offset: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
) -> list[MessageResponse]:
    msgs = await message_service.get_messages(db, conversation_id, offset, limit)
    return [MessageResponse.model_validate(m) for m in msgs]


@router.post(
    "/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=201,
)
async def create_message(
    conversation_id: UUID,
    data: MessageCreate,
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    msg = await message_service.add_message(db, conversation_id, data)
    return MessageResponse.model_validate(msg)


@router.post("/{conversation_id}/screenshot", response_model=ScreenshotUploadResponse)
async def upload_screenshot(
    conversation_id: UUID,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
) -> ScreenshotUploadResponse:
    # Placeholder — OCR integration will be added later
    return ScreenshotUploadResponse(ocr_text="", parsed_messages=[])


@router.post(
    "/{conversation_id}/generate",
    response_model=list[SuggestionResponse],
    tags=["Suggestions"],
)
async def generate_suggestions(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_config),
) -> list[SuggestionResponse]:
    suggestions = await suggestion_service.generate_suggestions(
        db, conversation_id, settings
    )
    return [SuggestionResponse.model_validate(s) for s in suggestions]
