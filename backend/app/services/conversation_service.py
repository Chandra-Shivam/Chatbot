"""Business logic for conversation operations."""

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.conversation import Conversation
from app.repositories.conversation_repo import ConversationRepository
from app.repositories.message_repo import MessageRepository
from app.schemas.conversation import ConversationCreate, ConversationUpdate
from app.utils.exceptions import ConversationArchivedError, NotFoundError


def _enrich(conv: Conversation) -> Conversation:
    """Attach computed fields so Pydantic response models can read them."""
    msgs = conv.messages or []
    conv.message_count = len(msgs)  # type: ignore[attr-defined]
    conv.last_message_preview = msgs[-1].content[:100] if msgs else None  # type: ignore[attr-defined]
    return conv


async def create_conversation(
    db: AsyncSession,
    data: ConversationCreate,
) -> Conversation:
    repo = ConversationRepository(db)
    conv = await repo.create(
        title=data.title,
        goal=data.goal,
        tone_profile_id=data.tone_profile_id,
    )
    return _enrich(conv)


async def get_conversation(db: AsyncSession, conversation_id: UUID) -> Conversation:
    repo = ConversationRepository(db)
    conv = await repo.get_with_messages(conversation_id)
    if conv is None:
        raise NotFoundError("Conversation", str(conversation_id))
    return _enrich(conv)


async def list_conversations(
    db: AsyncSession,
    offset: int = 0,
    limit: int = 50,
) -> list[Conversation]:
    repo = ConversationRepository(db)
    convs = await repo.get_active(offset=offset, limit=limit)
    return [_enrich(c) for c in convs]


async def update_conversation(
    db: AsyncSession,
    conversation_id: UUID,
    data: ConversationUpdate,
) -> Conversation:
    repo = ConversationRepository(db)
    existing = await repo.get_by_id(conversation_id)
    if existing is None:
        raise NotFoundError("Conversation", str(conversation_id))
    if existing.status == "archived":
        raise ConversationArchivedError(str(conversation_id))

    updated = await repo.update(
        conversation_id,
        **data.model_dump(exclude_unset=True),
    )
    return _enrich(updated)  # type: ignore[arg-type]


async def delete_conversation(db: AsyncSession, conversation_id: UUID) -> None:
    repo = ConversationRepository(db)
    existing = await repo.get_by_id(conversation_id)
    if existing is None:
        raise NotFoundError("Conversation", str(conversation_id))
    await repo.archive(conversation_id)


async def delete_all_conversations(db: AsyncSession) -> None:
    repo = ConversationRepository(db)
    convs = await repo.get_active()
    for conv in convs:
        await repo.archive(conv.id)


async def search_conversations(
    db: AsyncSession,
    query: str,
) -> list[Conversation]:
    repo = ConversationRepository(db)
    convs = await repo.search(query)
    return [_enrich(c) for c in convs]
