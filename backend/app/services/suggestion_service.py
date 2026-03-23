"""Business logic for reply suggestion generation and management."""

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.analyzer import MessageAnalyzer
from app.ai.generator import ReplyGenerator
from app.ai.providers.base import AIProvider
from app.ai.providers.ollama_provider import OllamaProvider
from app.ai.providers.vllm_provider import VLLMProvider
from app.ai.ranker import ReplyRanker
from app.config import Settings
from app.models.reply_suggestion import ReplySuggestion
from app.repositories.conversation_repo import ConversationRepository
from app.repositories.message_repo import MessageRepository
from app.repositories.suggestion_repo import SuggestionRepository
from app.utils.exceptions import NotFoundError, ValidationError


def get_ai_provider(settings: Settings) -> AIProvider:
    if settings.ai_provider == "ollama":
        return OllamaProvider()
    return VLLMProvider()


async def generate_suggestions(
    db: AsyncSession,
    conversation_id: UUID,
    settings: Settings,
) -> list[ReplySuggestion]:
    """Orchestrate the full suggestion-generation pipeline."""
    conv_repo = ConversationRepository(db)
    msg_repo = MessageRepository(db)
    sug_repo = SuggestionRepository(db)

    # 1. Get conversation with tone profile
    conversation = await conv_repo.get_with_tone_profile(conversation_id)
    if conversation is None:
        raise NotFoundError("Conversation", str(conversation_id))

    tone = conversation.tone_profile
    if tone is None:
        raise ValidationError("Conversation has no tone profile assigned")

    # 2. Get recent messages
    recent_msgs = await msg_repo.get_recent(conversation_id)
    formatted_msgs = [
        {"role": m.role.value, "content": m.content} for m in recent_msgs
    ]

    # 3. Find the latest incoming message
    latest = await msg_repo.get_latest(conversation_id)
    if latest is None:
        raise ValidationError("No messages in conversation")

    incoming_content = latest.content

    # 4. Create AI provider and components
    provider = get_ai_provider(settings)
    analyzer = MessageAnalyzer(provider)
    generator = ReplyGenerator(provider)

    # 5. Analyze the latest message
    ai_analysis = await analyzer.analyze(
        message=incoming_content,
        recent_messages=formatted_msgs,
        context_summary=conversation.context_summary,
    )

    # 6. Generate replies
    raw_suggestions = await generator.generate_replies(
        incoming_message=incoming_content,
        recent_messages=formatted_msgs,
        tone_name=tone.name,
        tone_system_prompt=tone.system_prompt,
        tone_custom_instructions=tone.custom_instructions,
        goal=conversation.goal,
        context_summary=conversation.context_summary,
        content_filter=tone.content_filter,
        ai_analysis=ai_analysis,
        temperature=tone.temperature,
        max_tokens=tone.max_tokens,
        top_p=tone.top_p,
        num_suggestions=settings.ai_num_suggestions,
    )

    # 7. Rank replies
    ranked = ReplyRanker.rank_suggestions(raw_suggestions)

    # 8. Clear old suggestions for this message, then store new ones
    await sug_repo.delete_for_message(latest.id)
    stored = await sug_repo.create_batch(latest.id, ranked)
    return stored


async def get_suggestions(
    db: AsyncSession,
    conversation_id: UUID,
) -> list[ReplySuggestion]:
    repo = SuggestionRepository(db)
    suggestions = await repo.get_latest_for_conversation(conversation_id)
    return list(suggestions)


async def select_suggestion(
    db: AsyncSession,
    suggestion_id: UUID,
) -> ReplySuggestion:
    repo = SuggestionRepository(db)
    suggestion = await repo.select_suggestion(suggestion_id)
    if suggestion is None:
        raise NotFoundError("Suggestion", str(suggestion_id))
    return suggestion


async def submit_feedback(
    db: AsyncSession,
    suggestion_id: UUID,
    feedback: str,
) -> ReplySuggestion:
    repo = SuggestionRepository(db)
    suggestion = await repo.set_feedback(suggestion_id, feedback)
    if suggestion is None:
        raise NotFoundError("Suggestion", str(suggestion_id))
    return suggestion
