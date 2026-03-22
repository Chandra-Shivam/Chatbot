"""Conversation repository — data access for conversation entities."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.repositories.base import BaseRepository
from app.models.conversation import Conversation


class ConversationRepository(BaseRepository[Conversation]):
    """Data access layer for conversations."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Conversation, session)

    async def get_with_messages(self, id: UUID) -> Conversation | None:
        """Get conversation with all messages eagerly loaded."""
        result = await self.session.execute(
            select(Conversation)
            .where(Conversation.id == id)
            .options(selectinload(Conversation.messages))
        )
        return result.scalar_one_or_none()

    async def get_with_tone_profile(self, id: UUID) -> Conversation | None:
        """Get conversation with tone profile eagerly loaded."""
        result = await self.session.execute(
            select(Conversation)
            .where(Conversation.id == id)
            .options(
                selectinload(Conversation.tone_profile),
                selectinload(Conversation.messages),
            )
        )
        return result.scalar_one_or_none()

    async def get_active(self, offset: int = 0, limit: int = 50) -> Sequence[Conversation]:
        """Get all active (non-archived) conversations."""
        result = await self.session.execute(
            select(Conversation)
            .where(Conversation.status == "active")
            .order_by(Conversation.updated_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return result.scalars().all()

    async def search(self, query: str, limit: int = 20) -> Sequence[Conversation]:
        """Search conversations by title."""
        result = await self.session.execute(
            select(Conversation)
            .where(Conversation.title.ilike(f"%{query}%"))
            .order_by(Conversation.updated_at.desc())
            .limit(limit)
        )
        return result.scalars().all()

    async def archive(self, id: UUID) -> Conversation | None:
        """Archive a conversation."""
        return await self.update(id, status="archived")
