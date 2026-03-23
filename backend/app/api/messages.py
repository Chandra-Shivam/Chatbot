"""Message API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, Query, UploadFile
from fastapi.responses import StreamingResponse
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


@router.post("/{conversation_id}/screenshot")
async def upload_screenshot(
    conversation_id: UUID,
    file: UploadFile,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_config),
):
    """Process screenshot: OCR → create incoming message → generate AI replies → discard image."""
    from PIL import Image
    import pytesseract
    import io

    # Read image into memory (never save to disk)
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes))

    # OCR — extract text
    ocr_text = pytesseract.image_to_string(image).strip()

    if not ocr_text:
        return {"ocr_text": "", "suggestions": [], "message": None}

    # Create an incoming message from extracted text
    msg_data = MessageCreate(content=ocr_text, role="incoming", source="screenshot")
    msg = await message_service.add_message(db, conversation_id, msg_data)

    # Generate AI reply suggestions
    suggestions = await suggestion_service.generate_suggestions(
        db, conversation_id, settings
    )

    return {
        "ocr_text": ocr_text,
        "message": MessageResponse.model_validate(msg),
        "suggestions": [SuggestionResponse.model_validate(s) for s in suggestions],
    }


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


@router.post(
    "/{conversation_id}/generate-stream",
    tags=["Suggestions"],
)
async def generate_suggestions_stream(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_config),
):
    """Stream suggestion generation as Server-Sent Events."""
    return StreamingResponse(
        suggestion_service.generate_suggestions_stream(db, conversation_id, settings),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
