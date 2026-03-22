from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.message import MessageResponse


class ConversationCreate(BaseModel):
    title: str
    goal: str | None = None
    tone_profile_id: uuid.UUID | None = None


class ConversationUpdate(BaseModel):
    title: str | None = None
    goal: str | None = None
    tone_profile_id: uuid.UUID | None = None
    auto_reply_enabled: bool | None = None
    status: str | None = None


class ConversationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    goal: str | None
    tone_profile_id: uuid.UUID | None
    auto_reply_enabled: bool
    context_summary: str | None
    status: str
    metadata_json: dict | None
    message_count: int = 0
    last_message_preview: str | None = None
    created_at: datetime
    updated_at: datetime


class ConversationDetailResponse(ConversationResponse):
    messages: list[MessageResponse] = []
