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
        """Parse AI response into suggestion dicts. Handles multiple output formats robustly."""
        import re
        text = response.strip()

        # Strip markdown code fences
        if text.startswith("```"):
            text = text.split("\n", 1)[1].rsplit("```", 1)[0].strip()

        # Strategy 1: Try to find and parse a JSON array ["str1", "str2"]
        arr_start = text.find("[")
        if arr_start != -1:
            arr_text = text[arr_start:]
            parsed = self._try_parse_json(arr_text)
            if isinstance(parsed, list) and len(parsed) > 0:
                return self._extract_replies(parsed, expected_count)

        # Strategy 2: Try to find and parse a JSON object {"reply1": "...", "reply2": "..."}
        obj_start = text.find("{")
        if obj_start != -1:
            obj_text = text[obj_start:]
            parsed = self._try_parse_json(obj_text)
            if isinstance(parsed, dict):
                # Extract all string values from the object
                replies = [v for v in parsed.values() if isinstance(v, str) and len(v) > 3]
                if replies:
                    return [{"reply": r, "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": i + 1}
                            for i, r in enumerate(replies[:expected_count])]

        # Strategy 3: Extract all quoted strings longer than 10 chars
        strings = re.findall(r'"([^"]{10,})"', text)
        if strings:
            return [{"reply": s, "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": i + 1}
                    for i, s in enumerate(strings[:expected_count])]

        # Strategy 4: Split by numbered patterns like "1." or "1)"
        numbered = re.findall(r'(?:^|\n)\s*\d+[.)]\s*(.+)', text)
        if len(numbered) >= expected_count:
            return [{"reply": s.strip().strip('"'), "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": i + 1}
                    for i, s in enumerate(numbered[:expected_count])]

        # Strategy 5: Use the raw text as a single reply
        cleaned = text.strip("[]{}\"' \n")
        if cleaned:
            logger.warning("Using raw text as single suggestion", raw=text[:200])
            return [{"reply": cleaned, "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": 1}]

        logger.error("Could not parse any suggestions from response", raw=text[:200])
        return [{"reply": "Sorry, I couldn't generate a good response. Please try again.", "reasoning": "", "tone_match": 5.0, "goal_alignment": 5.0, "rank": 1}]

    @staticmethod
    def _try_parse_json(text: str):
        """Try parsing JSON with progressive truncation repair."""
        try:
            return json.loads(text)
        except json.JSONDecodeError:
            pass

        # Try fixing truncated JSON
        for suffix in ['"]', ']', '"}', '}', '"}]', '"]']:
            try:
                return json.loads(text + suffix)
            except json.JSONDecodeError:
                continue

        # Try extracting just the first valid JSON structure
        depth = 0
        opener = text[0] if text else ''
        closer = ']' if opener == '[' else '}' if opener == '{' else None
        if closer:
            for i, ch in enumerate(text):
                if ch == opener:
                    depth += 1
                elif ch == closer:
                    depth -= 1
                    if depth == 0:
                        try:
                            return json.loads(text[:i + 1])
                        except json.JSONDecodeError:
                            break
        return None

    @staticmethod
    def _extract_replies(suggestions: list, expected_count: int) -> list[dict]:
        result = []
        for i, s in enumerate(suggestions[:expected_count]):
            if isinstance(s, str):
                result.append({"reply": s, "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": i + 1})
            elif isinstance(s, dict):
                # Try multiple key patterns: "reply", "reply1", "text", "content", "message"
                reply_text = (
                    s.get("reply") or s.get("text") or s.get("content") or s.get("message") or
                    s.get(f"reply{i+1}") or s.get(f"response{i+1}") or s.get("response") or ""
                )
                # If no known key, take the first string value
                if not reply_text:
                    for v in s.values():
                        if isinstance(v, str) and len(v) > 3:
                            reply_text = v
                            break
                result.append({
                    "reply": reply_text,
                    "reasoning": s.get("reasoning", ""),
                    "tone_match": min(max(float(s.get("tone_match", 7)), 0), 10),
                    "goal_alignment": min(max(float(s.get("goal_alignment", 7)), 0), 10),
                    "rank": i + 1,
                })
        return result or [{"reply": str(suggestions), "reasoning": "", "tone_match": 7.0, "goal_alignment": 7.0, "rank": 1}]
