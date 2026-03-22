"""Prompt factory — builds complete prompts from conversation context and user preferences."""

from app.ai.prompt.templates import BASE_SYSTEM_TEMPLATE, ANALYSIS_TEMPLATE, SUMMARIZE_TEMPLATE


class PromptFactory:
    """Constructs AI prompts from conversation state, tone profile, and user goals."""

    @staticmethod
    def build_reply_prompt(
        incoming_message: str,
        recent_messages: list[dict[str, str]],
        tone_name: str,
        tone_system_prompt: str,
        tone_custom_instructions: str | None,
        goal: str | None,
        context_summary: str | None,
        content_filter: dict | None,
        ai_analysis: dict | None,
        num_suggestions: int = 3,
    ) -> list[dict[str, str]]:
        """Build a complete prompt for reply generation."""

        # Format recent messages
        messages_text = PromptFactory._format_messages(recent_messages)

        # Build content filter section
        filter_section = ""
        if content_filter:
            rules = "\n".join(f"- {k}: {v}" for k, v in content_filter.items())
            filter_section = f"CONTENT RULES:\n{rules}"

        # Build analysis section
        analysis_section = ""
        if ai_analysis:
            analysis_section = (
                f"SENDER ANALYSIS:\n"
                f"- Sentiment: {ai_analysis.get('sentiment', 'unknown')}\n"
                f"- Intent: {ai_analysis.get('intent', 'unknown')}\n"
                f"- Emotional tone: {ai_analysis.get('emotional_tone', 'unknown')}\n"
                f"- Topics: {', '.join(ai_analysis.get('topics', []))}"
            )

        system_prompt = BASE_SYSTEM_TEMPLATE.format(
            num_suggestions=num_suggestions,
            tone_name=tone_name,
            tone_system_prompt=tone_system_prompt,
            tone_custom_instructions=tone_custom_instructions or "No additional instructions.",
            goal=goal or "No specific goal set. Generate natural, contextually appropriate replies.",
            content_filter_section=filter_section,
            context_summary=context_summary or "No prior context available.",
            recent_messages=messages_text or "No prior messages.",
            incoming_message=incoming_message,
            analysis_section=analysis_section,
        )

        return [{"role": "system", "content": system_prompt}]

    @staticmethod
    def build_analysis_prompt(
        message: str,
        recent_messages: list[dict[str, str]],
        context_summary: str | None,
    ) -> list[dict[str, str]]:
        """Build a prompt for sentiment/intent analysis."""

        messages_text = PromptFactory._format_messages(recent_messages)

        prompt = ANALYSIS_TEMPLATE.format(
            context_summary=context_summary or "No prior context.",
            recent_messages=messages_text or "No prior messages.",
            message=message,
        )

        return [{"role": "user", "content": prompt}]

    @staticmethod
    def build_summarize_prompt(
        new_messages: list[dict[str, str]],
        previous_summary: str | None,
    ) -> list[dict[str, str]]:
        """Build a prompt for conversation summarization."""

        messages_text = PromptFactory._format_messages(new_messages)

        prompt = SUMMARIZE_TEMPLATE.format(
            previous_summary=previous_summary or "No previous summary.",
            new_messages=messages_text,
        )

        return [{"role": "user", "content": prompt}]

    @staticmethod
    def _format_messages(messages: list[dict[str, str]]) -> str:
        """Format message history into readable text."""
        if not messages:
            return ""

        lines = []
        for msg in messages:
            role = msg.get("role", "unknown")
            content = msg.get("content", "")
            if role == "incoming":
                lines.append(f"[Them]: {content}")
            elif role == "outgoing":
                lines.append(f"[You]: {content}")
            else:
                lines.append(f"[{role}]: {content}")

        return "\n".join(lines)
