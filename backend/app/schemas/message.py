import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class MessageCreate(BaseModel):
    content: str
    role: str
    source: str = "text"


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    conversation_id: uuid.UUID
    role: str
    content: str
    source: str
    screenshot_url: str | None
    ocr_text: str | None
    ai_analysis: dict[str, Any] | None
    created_at: datetime


class ParsedMessage(BaseModel):
    role: str
    content: str


class ScreenshotUploadResponse(BaseModel):
    ocr_text: str
    parsed_messages: list[ParsedMessage]
