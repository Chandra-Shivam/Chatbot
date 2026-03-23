"""Prompt factory — builds complete prompts from conversation context and user preferences."""

from app.ai.prompt.templates import (
    BASE_SYSTEM_TEMPLATE,
    BASE_USER_TEMPLATE,
    ANALYSIS_TEMPLATE,
    SUMMARIZE_TEMPLATE,
)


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

        # Build recent context — crucial for avoiding repetition
        messages_text = PromptFactory._format_messages(recent_messages)
        recent_context = ""
        if not messages_text and not context_summary:
            recent_context = (
                "NOTE: This is our FIRST interaction with this person. "
                "No history. Start fresh, be natural, don't assume familiarity.\n\n"
            )
        else:
            if messages_text:
                recent_context = f"Our conversation so far (DON'T repeat any of this):\n{messages_text}\n\n"
            if context_summary:
                recent_context = f"Background: {context_summary}\n{recent_context}"

        # Build content filter section
        filter_section = ""
        if content_filter:
            rules = "\n".join(f"- {k}: {v}" for k, v in content_filter.items())
            filter_section = f"CONTENT RULES:\n{rules}"

        # Build analysis section
        analysis_section = ""
        if ai_analysis and ai_analysis.get("intent") not in (None, "unknown", "analysis_failed"):
            analysis_section = (
                f"ANALYSIS: sentiment={ai_analysis.get('sentiment', 'unknown')}, "
                f"intent={ai_analysis.get('intent', 'unknown')}, "
                f"tone={ai_analysis.get('emotional_tone', 'unknown')}"
            )

        # Build goal section — only include if there's an actual goal
        goal_section = ""
        if goal:
            goal_section = f"Conversation goal: {goal}\n"

        system_prompt = BASE_SYSTEM_TEMPLATE.format(
            num_suggestions=num_suggestions,
            tone_name=tone_name,
            tone_system_prompt=tone_system_prompt,
            tone_custom_instructions=tone_custom_instructions or "",
        )

        user_prompt = BASE_USER_TEMPLATE.format(
            num_suggestions=num_suggestions,
            incoming_message=incoming_message,
            recent_context=recent_context,
            goal_section=goal_section,
            content_filter_section=filter_section,
            analysis_section=analysis_section,
        )

        return [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

    @staticmethod
    def build_analysis_prompt(
        message: str,
        recent_messages: list[dict[str, str]],
        context_summary: str | None,
    ) -> list[dict[str, str]]:
        """Build a prompt for sentiment/intent analysis."""

        context_info = ""
        messages_text = PromptFactory._format_messages(recent_messages)
        if context_summary:
            context_info += f"CONTEXT: {context_summary}\n"
        if messages_text:
            context_info += f"RECENT MESSAGES:\n{messages_text}\n\n"

        prompt = ANALYSIS_TEMPLATE.format(
            context_info=context_info,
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
