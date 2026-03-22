"""Conversation context summarizer — manages rolling summaries for long conversations."""

from app.ai.providers.base import AIProvider
from app.ai.prompt.factory import PromptFactory
from app.utils.logging import get_logger

logger = get_logger(__name__)


class ConversationSummarizer:
    """Creates rolling summaries of conversation history to manage context window."""

    def __init__(self, provider: AIProvider) -> None:
        self.provider = provider

    async def summarize(
        self,
        new_messages: list[dict[str, str]],
        previous_summary: str | None = None,
    ) -> str:
        """Generate a summary incorporating new messages into the existing context.

        Args:
            new_messages: Recent messages to incorporate
            previous_summary: Existing conversation summary (if any)

        Returns:
            Updated summary text
        """
        prompt = PromptFactory.build_summarize_prompt(
            new_messages=new_messages,
            previous_summary=previous_summary,
        )

        try:
            summary = await self.provider.generate(
                messages=prompt,
                temperature=0.3,  # Low temperature for factual summarization
                max_tokens=400,
            )
            return summary.strip()
        except Exception as e:
            logger.error("Conversation summarization failed", error=str(e))
            # Return previous summary or a fallback
            return previous_summary or "Summary generation failed."

    @staticmethod
    def should_summarize(message_count: int, last_summary_count: int, threshold: int = 20) -> bool:
        """Determine if a new summary should be generated.

        Args:
            message_count: Current total message count
            last_summary_count: Message count when last summary was created
            threshold: Number of new messages before re-summarizing

        Returns:
            True if summarization should be triggered
        """
        return (message_count - last_summary_count) >= threshold
