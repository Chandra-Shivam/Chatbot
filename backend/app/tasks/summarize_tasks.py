"""Background tasks for conversation context summarization."""

from app.tasks.celery_app import celery_app
from app.utils.logging import get_logger

logger = get_logger(__name__)


@celery_app.task(bind=True, name="app.tasks.summarize_tasks.summarize_conversation")
def summarize_conversation_task(
    self,
    conversation_id: str,
    new_messages: list[dict[str, str]],
    previous_summary: str | None,
) -> str:
    """Summarize conversation context in the background.

    Args:
        conversation_id: UUID of the conversation
        new_messages: Recent messages to incorporate
        previous_summary: Existing summary text

    Returns:
        Updated summary text
    """
    import asyncio
    from app.ai.summarizer import ConversationSummarizer
    from app.ai.providers.vllm_provider import VLLMProvider
    from app.config import get_settings

    logger.info("Summarizing conversation", conversation_id=conversation_id, task_id=self.request.id)

    try:
        settings = get_settings()
        if settings.ai_provider == "ollama":
            from app.ai.providers.ollama_provider import OllamaProvider
            provider = OllamaProvider()
        else:
            provider = VLLMProvider()

        summarizer = ConversationSummarizer(provider)

        summary = asyncio.run(
            summarizer.summarize(
                new_messages=new_messages,
                previous_summary=previous_summary,
            )
        )

        logger.info("Conversation summarized", conversation_id=conversation_id)
        return summary
    except Exception as e:
        logger.error("Summarization failed", error=str(e), conversation_id=conversation_id)
        return previous_summary or "Summarization failed."
