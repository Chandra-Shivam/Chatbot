"""Conversation API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.conversation import (
    ConversationCreate,
    ConversationDetailResponse,
    ConversationResponse,
    ConversationUpdate,
)
from app.schemas.suggestion import SuggestionResponse
from app.services import conversation_service, suggestion_service

router = APIRouter()


@router.post("/", response_model=ConversationResponse, status_code=201)
async def create_conversation(
    data: ConversationCreate,
    db: AsyncSession = Depends(get_db),
) -> ConversationResponse:
    conv = await conversation_service.create_conversation(db, data)
    return ConversationResponse.model_validate(conv)


@router.get("/", response_model=list[ConversationResponse])
async def list_conversations(
    offset: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: str | None = Query(None),
    db: AsyncSession = Depends(get_db),
) -> list[ConversationResponse]:
    if search:
        convs = await conversation_service.search_conversations(db, search)
    else:
        convs = await conversation_service.list_conversations(db, offset, limit)
    return [ConversationResponse.model_validate(c) for c in convs]


@router.get("/{conversation_id}", response_model=ConversationDetailResponse)
async def get_conversation(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> ConversationDetailResponse:
    conv = await conversation_service.get_conversation(db, conversation_id)
    return ConversationDetailResponse.model_validate(conv)


@router.put("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: UUID,
    data: ConversationUpdate,
    db: AsyncSession = Depends(get_db),
) -> ConversationResponse:
    conv = await conversation_service.update_conversation(db, conversation_id, data)
    return ConversationResponse.model_validate(conv)


@router.delete("/{conversation_id}", status_code=204)
async def delete_conversation(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> None:
    await conversation_service.delete_conversation(db, conversation_id)


@router.delete("/", status_code=204)
async def delete_all_conversations(
    db: AsyncSession = Depends(get_db),
) -> None:
    await conversation_service.delete_all_conversations(db)


@router.get(
    "/{conversation_id}/suggestions",
    response_model=list[SuggestionResponse],
    tags=["Suggestions"],
)
async def get_conversation_suggestions(
    conversation_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> list[SuggestionResponse]:
    suggestions = await suggestion_service.get_suggestions(db, conversation_id)
    return [SuggestionResponse.model_validate(s) for s in suggestions]
