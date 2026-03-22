"""Sentiment and intent analysis for incoming messages."""

import json
from app.ai.providers.base import AIProvider
from app.ai.prompt.factory import PromptFactory
from app.utils.logging import get_logger

logger = get_logger(__name__)


class MessageAnalyzer:
    """Analyzes incoming messages for sentiment, intent, and key topics."""

    def __init__(self, provider: AIProvider) -> None:
        self.provider = provider

    async def analyze(
        self,
        message: str,
        recent_messages: list[dict[str, str]] | None = None,
        context_summary: str | None = None,
    ) -> dict:
        """Analyze a message and return structured analysis.

        Returns dict with: sentiment, intent, topics, confidence, emotional_tone
        """
        prompt = PromptFactory.build_analysis_prompt(
            message=message,
            recent_messages=recent_messages or [],
            context_summary=context_summary,
        )

        try:
            response = await self.provider.generate(
                messages=prompt,
                temperature=0.3,  # Low temperature for consistent analysis
                max_tokens=256,
            )
            analysis = json.loads(response)
            return {
                "sentiment": analysis.get("sentiment", "neutral"),
                "intent": analysis.get("intent", ""),
                "topics": analysis.get("topics", []),
                "confidence": analysis.get("confidence", 0.5),
                "emotional_tone": analysis.get("emotional_tone", "neutral"),
            }
        except json.JSONDecodeError:
            logger.warning("Failed to parse AI analysis response", raw=response)
            return {
                "sentiment": "neutral",
                "intent": "unknown",
                "topics": [],
                "confidence": 0.0,
                "emotional_tone": "neutral",
            }
        except Exception as e:
            logger.error("Message analysis failed", error=str(e))
            return {
                "sentiment": "neutral",
                "intent": "analysis_failed",
                "topics": [],
                "confidence": 0.0,
                "emotional_tone": "neutral",
            }
