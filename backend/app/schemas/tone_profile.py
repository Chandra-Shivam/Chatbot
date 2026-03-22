import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class ToneProfileCreate(BaseModel):
    name: str
    description: str | None = None
    system_prompt: str
    temperature: float = 0.7
    top_p: float = 0.9
    max_tokens: int = 512
    custom_instructions: str | None = None
    content_filter: dict[str, Any] | None = None
    is_default: bool = False


class ToneProfileUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    system_prompt: str | None = None
    temperature: float | None = None
    top_p: float | None = None
    max_tokens: int | None = None
    custom_instructions: str | None = None
    content_filter: dict[str, Any] | None = None
    is_default: bool | None = None


class ToneProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    description: str | None
    system_prompt: str
    temperature: float
    top_p: float
    max_tokens: int
    custom_instructions: str | None
    content_filter: dict[str, Any] | None
    is_default: bool
    created_at: datetime
    updated_at: datetime
