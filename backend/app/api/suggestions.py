"""Suggestion API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.suggestion import SuggestionFeedback, SuggestionResponse
from app.services import suggestion_service

router = APIRouter()


@router.post("/{suggestion_id}/select", response_model=SuggestionResponse)
async def select_suggestion(
    suggestion_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> SuggestionResponse:
    suggestion = await suggestion_service.select_suggestion(db, suggestion_id)
    return SuggestionResponse.model_validate(suggestion)


@router.post("/{suggestion_id}/feedback", response_model=SuggestionResponse)
async def submit_feedback(
    suggestion_id: UUID,
    data: SuggestionFeedback,
    db: AsyncSession = Depends(get_db),
) -> SuggestionResponse:
    suggestion = await suggestion_service.submit_feedback(
        db, suggestion_id, data.feedback
    )
    return SuggestionResponse.model_validate(suggestion)
