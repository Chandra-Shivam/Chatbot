import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class SuggestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    message_id: uuid.UUID
    content: str
    tone_match_score: float
    goal_alignment_score: float
    rank: int
    selected: bool
    edited_content: str | None
    feedback: str | None
    created_at: datetime


class SuggestionFeedback(BaseModel):
    feedback: Literal["good", "bad"]
