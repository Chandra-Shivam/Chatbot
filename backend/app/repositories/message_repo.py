"""Message repository — data access for message entities."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import BaseRepository
from app.models.message import Message


class MessageRepository(BaseRepository[Message]):
    """Data access layer for messages."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Message, session)

    async def get_by_conversation(
        self,
        conversation_id: UUID,
        offset: int = 0,
        limit: int = 100,
    ) -> Sequence[Message]:
        """Get all messages for a conversation, ordered by creation time."""
        result = await self.session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.asc())
            .offset(offset)
            .limit(limit)
        )
        return result.scalars().all()

    async def get_recent(
        self,
        conversation_id: UUID,
        limit: int = 15,
    ) -> Sequence[Message]:
        """Get the most recent messages for context building."""
        result = await self.session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc())
            .limit(limit)
        )
        messages = result.scalars().all()
        return list(reversed(messages))  # Return in chronological order

    async def get_latest(self, conversation_id: UUID) -> Message | None:
        """Get the latest message in a conversation."""
        result = await self.session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def count_by_conversation(self, conversation_id: UUID) -> int:
        """Count messages in a conversation."""
        result = await self.session.execute(
            select(func.count())
            .select_from(Message)
            .where(Message.conversation_id == conversation_id)
        )
        return result.scalar_one()

    async def get_since_count(
        self,
        conversation_id: UUID,
        since_count: int,
    ) -> Sequence[Message]:
        """Get messages added since a given message count (for summarization)."""
        result = await self.session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.created_at.asc())
            .offset(since_count)
        )
        return result.scalars().all()
