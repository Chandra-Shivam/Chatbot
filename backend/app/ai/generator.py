"""Reply generation orchestrator — generates multiple reply suggestions."""

import json
from typing import AsyncGenerator

from app.ai.providers.base import AIProvider
from app.ai.prompt.factory import PromptFactory
from app.utils.logging import get_logger
from app.utils.exceptions import AIServiceError

logger = get_logger(__name__)


class ReplyGenerator:
    """Generates reply suggestions using the AI provider and prompt factory."""

    def __init__(self, provider: AIProvider) -> None:
        self.provider = provider

    async def generate_replies(
        self,
        incoming_message: str,
        recent_messages: list[dict[str, str]],
        tone_name: str,
        tone_system_prompt: str,
        tone_custom_instructions: str | None,
        goal: str | None,
        context_summary: str | None,
        content_filter: dict | None,
        ai_analysis: dict | None,
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
        num_suggestions: int = 3,
    ) -> list[dict]:
        """Generate multiple reply suggestions.

        Returns list of dicts with: reply, reasoning, tone_match, goal_alignment
        """
        prompt = PromptFactory.build_reply_prompt(
            incoming_message=incoming_message,
            recent_messages=recent_messages,
            tone_name=tone_name,
            tone_system_prompt=tone_system_prompt,
            tone_custom_instructions=tone_custom_instructions,
            goal=goal,
            context_summary=context_summary,
            content_filter=content_filter,
            ai_analysis=ai_analysis,
            num_suggestions=num_suggestions,
        )

        try:
            response = await self.provider.generate(
                messages=prompt,
                temperature=temperature,
                max_tokens=max_tokens,
                top_p=top_p,
            )
            suggestions = self._parse_suggestions(response, num_suggestions)
            return suggestions
        except AIServiceError:
            raise
        except Exception as e:
            logger.error("Reply generation failed", error=str(e))
            raise AIServiceError(f"Failed to generate replies: {e}") from e

    async def generate_replies_stream(
        self,
        incoming_message: str,
        recent_messages: list[dict[str, str]],
        tone_name: str,
        tone_system_prompt: str,
        tone_custom_instructions: str | None,
        goal: str | None,
        context_summary: str | None,
        content_filter: dict | None,
        ai_analysis: dict | None,
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
        num_suggestions: int = 3,
    ) -> AsyncGenerator[str, None]:
        """Stream reply generation token-by-token for real-time UI."""
        prompt = PromptFactory.build_reply_prompt(
            incoming_message=incoming_message,
            recent_messages=recent_messages,
            tone_name=tone_name,
            tone_system_prompt=tone_system_prompt,
            tone_custom_instructions=tone_custom_instructions,
            goal=goal,
            context_summary=context_summary,
            content_filter=content_filter,
            ai_analysis=ai_analysis,
            num_suggestions=num_suggestions,
        )

        async for token in self.provider.generate_stream(
            messages=prompt,
            temperature=temperature,
            max_tokens=max_tokens,
            top_p=top_p,
        ):
            yield token

    def _parse_suggestions(self, response: str, expected_count: int) -> list[dict]:
        """Parse JSON response into suggestion dicts. Handles truncated output."""
        text = response.strip()

        # Strip markdown code fences
        if text.startswith("```"):
            text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()

        # Find the JSON array
        start = text.find("[")
        if start == -1:
            logger.warning("No JSON array found in response", raw=text[:200])
            return [{"reply": text, "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": 1}]

        text = text[start:]

        # Try to parse as-is first
        try:
            suggestions = json.loads(text)
            return self._extract_replies(suggestions, expected_count)
        except json.JSONDecodeError:
            pass

        # Handle truncated JSON — try progressively closing brackets
        for suffix in ["]", "}]", "\"}]", "\", \"tone_match\": 5, \"goal_alignment\": 5}]"]:
            try:
                suggestions = json.loads(text + suffix)
                return self._extract_replies(suggestions, expected_count)
            except json.JSONDecodeError:
                continue

        # Last resort: extract individual objects with regex
        import re
        objects = re.findall(r'\{[^{}]*"reply"\s*:\s*"([^"]*)"[^{}]*\}', text)
        if objects:
            return [{"reply": obj, "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": i + 1}
                    for i, obj in enumerate(objects[:expected_count])]

        logger.warning("Could not parse suggestions", raw=text[:200])
        return [{"reply": text.strip("[]{}\" \n"), "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": 1}]

    @staticmethod
    def _extract_replies(suggestions: list, expected_count: int) -> list[dict]:
        if not isinstance(suggestions, list):
            return [{"reply": str(suggestions), "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": 1}]
        result = []
        for i, s in enumerate(suggestions[:expected_count]):
            if isinstance(s, dict):
                result.append({
                    "reply": s.get("reply", ""),
                    "reasoning": s.get("reasoning", ""),
                    "tone_match": min(max(float(s.get("tone_match", 5)), 0), 10),
                    "goal_alignment": min(max(float(s.get("goal_alignment", 5)), 0), 10),
                    "rank": i + 1,
                })
        return result or [{"reply": str(suggestions), "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": 1}]
