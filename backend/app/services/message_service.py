"""Business logic for message operations."""

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.message import Message
from app.repositories.conversation_repo import ConversationRepository
from app.repositories.message_repo import MessageRepository
from app.schemas.message import MessageCreate
from app.utils.exceptions import ConversationArchivedError, NotFoundError


async def _ensure_conversation_active(
    db: AsyncSession,
    conversation_id: UUID,
) -> None:
    repo = ConversationRepository(db)
    conv = await repo.get_by_id(conversation_id)
    if conv is None:
        raise NotFoundError("Conversation", str(conversation_id))
    if conv.status == "archived":
        raise ConversationArchivedError(str(conversation_id))


async def add_message(
    db: AsyncSession,
    conversation_id: UUID,
    data: MessageCreate,
) -> Message:
    await _ensure_conversation_active(db, conversation_id)
    repo = MessageRepository(db)
    return await repo.create(
        conversation_id=conversation_id,
        role=data.role,
        content=data.content,
        source=data.source,
    )


async def get_messages(
    db: AsyncSession,
    conversation_id: UUID,
    offset: int = 0,
    limit: int = 100,
) -> list[Message]:
    repo = MessageRepository(db)
    msgs = await repo.get_by_conversation(conversation_id, offset=offset, limit=limit)
    return list(msgs)


async def get_recent_messages(
    db: AsyncSession,
    conversation_id: UUID,
    limit: int = 15,
) -> list[dict[str, str]]:
    """Return recent messages formatted for AI prompt consumption."""
    repo = MessageRepository(db)
    msgs = await repo.get_recent(conversation_id, limit=limit)
    return [{"role": msg.role.value, "content": msg.content} for msg in msgs]


async def get_message_count(
    db: AsyncSession,
    conversation_id: UUID,
) -> int:
    repo = MessageRepository(db)
    return await repo.count_by_conversation(conversation_id)
