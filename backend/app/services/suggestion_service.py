"""Business logic for reply suggestion generation and management."""

import json
from typing import AsyncGenerator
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
from app.utils.logging import get_logger

logger = get_logger(__name__)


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

    # 2. Get recent messages (last 6 for good context)
    recent_msgs = await msg_repo.get_recent(conversation_id)
    formatted_msgs = [
        {"role": m.role.value, "content": m.content} for m in recent_msgs
    ][-6:]

    # 3. Find the latest incoming message
    latest = await msg_repo.get_latest(conversation_id)
    if latest is None:
        raise ValidationError("No messages in conversation")

    incoming_content = latest.content

    # 4. Create AI provider and generator (skip separate analysis for speed)
    provider = get_ai_provider(settings)
    generator = ReplyGenerator(provider)

    # 5. Generate replies directly (analysis is now inline in the prompt)
    raw_suggestions = await generator.generate_replies(
        incoming_message=incoming_content,
        recent_messages=formatted_msgs,
        tone_name=tone.name,
        tone_system_prompt=tone.system_prompt,
        tone_custom_instructions=tone.custom_instructions,
        goal=conversation.goal,
        context_summary=conversation.context_summary,
        content_filter=tone.content_filter,
        ai_analysis=None,
        temperature=tone.temperature,
        max_tokens=max(tone.max_tokens, 400),
        top_p=tone.top_p,
        num_suggestions=settings.ai_num_suggestions,
    )

    # 7. Rank replies (heuristic scoring + goal keyword matching)
    ranked = ReplyRanker.rank_suggestions(raw_suggestions, goal=conversation.goal)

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


async def generate_suggestions_stream(
    db: AsyncSession,
    conversation_id: UUID,
    settings: Settings,
) -> AsyncGenerator[str, None]:
    """Stream suggestion generation as SSE events.

    Events:
      data: {"type":"token","content":"..."} — raw token from model
      data: {"type":"suggestion","index":0,"content":"..."} — parsed complete suggestion
      data: {"type":"done","suggestions":[...]} — all done, includes stored suggestion objects
      data: {"type":"error","message":"..."} — on failure
    """
    conv_repo = ConversationRepository(db)
    msg_repo = MessageRepository(db)
    sug_repo = SuggestionRepository(db)

    conversation = await conv_repo.get_with_tone_profile(conversation_id)
    if conversation is None:
        yield f"data: {json.dumps({'type': 'error', 'message': 'Conversation not found'})}\n\n"
        return

    tone = conversation.tone_profile
    if tone is None:
        yield f"data: {json.dumps({'type': 'error', 'message': 'No tone profile'})}\n\n"
        return

    recent_msgs = await msg_repo.get_recent(conversation_id)
    formatted_msgs = [
        {"role": m.role.value, "content": m.content} for m in recent_msgs
    ][-6:]

    latest = await msg_repo.get_latest(conversation_id)
    if latest is None:
        yield f"data: {json.dumps({'type': 'error', 'message': 'No messages'})}\n\n"
        return

    provider = get_ai_provider(settings)
    generator = ReplyGenerator(provider)

    # Stream tokens and accumulate the full response
    full_text = ""
    last_emitted: dict[int, str] = {}  # track last emitted content per suggestion index
    try:
        async for token in generator.generate_replies_stream(
            incoming_message=latest.content,
            recent_messages=formatted_msgs,
            tone_name=tone.name,
            tone_system_prompt=tone.system_prompt,
            tone_custom_instructions=tone.custom_instructions,
            goal=conversation.goal,
            context_summary=conversation.context_summary,
            content_filter=tone.content_filter,
            ai_analysis=None,
            temperature=tone.temperature,
            max_tokens=max(tone.max_tokens, 400),
            top_p=tone.top_p,
            num_suggestions=settings.ai_num_suggestions,
        ):
            full_text += token

            # Try to extract completed suggestions incrementally
            try:
                trimmed = full_text.strip()
                start = trimmed.find("[")
                if start != -1:
                    partial = trimmed[start:]
                    for suffix in ["", "]", "\"]"]:
                        try:
                            arr = json.loads(partial + suffix)
                            if isinstance(arr, list):
                                for i, item in enumerate(arr):
                                    text = item if isinstance(item, str) else item.get("reply", "")
                                    if text and text != last_emitted.get(i):
                                        last_emitted[i] = text
                                        yield f"data: {json.dumps({'type': 'suggestion', 'index': i, 'content': text})}\n\n"
                            break
                        except json.JSONDecodeError:
                            continue
            except Exception:
                pass

    except Exception as e:
        logger.error("Streaming generation failed", error=str(e))
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        return

    # Parse final result, rank, and store
    try:
        raw_suggestions = generator._parse_suggestions(full_text, settings.ai_num_suggestions)
        ranked = ReplyRanker.rank_suggestions(raw_suggestions, goal=conversation.goal)
        await sug_repo.delete_for_message(latest.id)
        stored = await sug_repo.create_batch(latest.id, ranked)

        stored_data = [
            {
                "id": str(s.id),
                "message_id": str(s.message_id),
                "content": s.content,
                "tone_match_score": s.tone_match_score,
                "goal_alignment_score": s.goal_alignment_score,
                "rank": s.rank,
                "selected": s.selected,
                "edited_content": s.edited_content,
                "feedback": s.feedback,
                "created_at": s.created_at.isoformat(),
            }
            for s in stored
        ]
        yield f"data: {json.dumps({'type': 'done', 'suggestions': stored_data})}\n\n"
    except Exception as e:
        logger.error("Failed to store streamed suggestions", error=str(e))
        yield f"data: {json.dumps({'type': 'error', 'message': f'Parse/store failed: {e}'})}\n\n"
