"""Reply suggestion repository — data access for suggestion entities."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import BaseRepository
from app.models.reply_suggestion import ReplySuggestion


class SuggestionRepository(BaseRepository[ReplySuggestion]):
    """Data access layer for reply suggestions."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ReplySuggestion, session)

    async def get_by_message(
        self,
        message_id: UUID,
    ) -> Sequence[ReplySuggestion]:
        """Get all suggestions for a message, ranked."""
        result = await self.session.execute(
            select(ReplySuggestion)
            .where(ReplySuggestion.message_id == message_id)
            .order_by(ReplySuggestion.rank.asc())
        )
        return result.scalars().all()

    async def get_latest_for_conversation(
        self,
        conversation_id: UUID,
        limit: int = 5,
    ) -> Sequence[ReplySuggestion]:
        """Get the latest suggestions for a conversation (via its latest message)."""
        from app.models.message import Message

        # Find the latest message that has suggestions
        msg_result = await self.session.execute(
            select(Message.id)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc())
            .limit(1)
        )
        message_id = msg_result.scalar_one_or_none()
        if message_id is None:
            return []

        return await self.get_by_message(message_id)

    async def select_suggestion(self, id: UUID) -> ReplySuggestion | None:
        """Mark a suggestion as selected (and deselect siblings)."""
        suggestion = await self.get_by_id(id)
        if suggestion is None:
            return None

        # Deselect all other suggestions for the same message
        await self.session.execute(
            update(ReplySuggestion)
            .where(
                ReplySuggestion.message_id == suggestion.message_id,
                ReplySuggestion.id != id,
            )
            .values(selected=False)
        )

        # Select this one
        suggestion.selected = True
        await self.session.flush()
        await self.session.refresh(suggestion)
        return suggestion

    async def set_feedback(self, id: UUID, feedback: str) -> ReplySuggestion | None:
        """Set feedback (good/bad) on a suggestion."""
        return await self.update(id, feedback=feedback)

    async def delete_for_message(self, message_id: UUID) -> None:
        """Delete all suggestions for a given message."""
        await self.session.execute(
            delete(ReplySuggestion).where(ReplySuggestion.message_id == message_id)
        )
        await self.session.flush()

    async def create_batch(
        self,
        message_id: UUID,
        suggestions: list[dict],
    ) -> list[ReplySuggestion]:
        """Create multiple suggestions at once for a message."""
        created = []
        for s in suggestions:
            instance = await self.create(
                message_id=message_id,
                content=s["reply"],
                tone_match_score=s.get("tone_match_score", 0.5),
                goal_alignment_score=s.get("goal_alignment_score", 0.5),
                rank=s.get("rank", 0),
            )
            created.append(instance)
        return created
