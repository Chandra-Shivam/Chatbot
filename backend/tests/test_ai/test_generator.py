"""Tests for the reply generator."""

import json
import pytest
from unittest.mock import AsyncMock

from app.ai.generator import ReplyGenerator
from app.utils.exceptions import AIServiceError


class TestReplyGenerator:
    """Tests for ReplyGenerator reply generation."""

    @pytest.fixture
    def generator(self, mock_ai_provider):
        return ReplyGenerator(mock_ai_provider)

    async def test_generate_replies_success(self, generator, mock_ai_provider):
        """Test successful reply generation."""
        mock_ai_provider.generate.return_value = json.dumps([
            {"reply": "Sure, I'd love to!", "reasoning": "Enthusiastic agreement", "tone_match": 8, "goal_alignment": 7},
            {"reply": "Let me think about it.", "reasoning": "Thoughtful response", "tone_match": 7, "goal_alignment": 6},
            {"reply": "When were you thinking?", "reasoning": "Shows interest", "tone_match": 8, "goal_alignment": 8},
        ])

        result = await generator.generate_replies(
            incoming_message="Want to grab coffee?",
            recent_messages=[],
            tone_name="Casual",
            tone_system_prompt="Be relaxed.",
            tone_custom_instructions=None,
            goal="Accept the invitation",
            context_summary=None,
            content_filter=None,
            ai_analysis=None,
            num_suggestions=3,
        )

        assert len(result) == 3
        assert result[0]["reply"] == "Sure, I'd love to!"
        assert result[0]["tone_match"] == 8
        assert result[0]["goal_alignment"] == 7
        assert result[0]["rank"] == 1

    async def test_generate_replies_json_fallback(self, generator, mock_ai_provider):
        """Test fallback when AI returns non-JSON."""
        mock_ai_provider.generate.return_value = "Just a plain text reply."

        result = await generator.generate_replies(
            incoming_message="Hello",
            recent_messages=[],
            tone_name="Casual",
            tone_system_prompt="Be casual.",
            tone_custom_instructions=None,
            goal=None,
            context_summary=None,
            content_filter=None,
            ai_analysis=None,
            num_suggestions=3,
        )

        assert len(result) == 1
        assert result[0]["reply"] == "Just a plain text reply."
        assert result[0]["rank"] == 1

    async def test_generate_replies_markdown_wrapped(self, generator, mock_ai_provider):
        """Test parsing when AI wraps JSON in markdown code blocks."""
        mock_ai_provider.generate.return_value = '```json\n[{"reply": "Test", "reasoning": "r", "tone_match": 5, "goal_alignment": 5}]\n```'

        result = await generator.generate_replies(
            incoming_message="Hello",
            recent_messages=[],
            tone_name="Casual",
            tone_system_prompt="Be casual.",
            tone_custom_instructions=None,
            goal=None,
            context_summary=None,
            content_filter=None,
            ai_analysis=None,
            num_suggestions=1,
        )

        assert len(result) == 1
        assert result[0]["reply"] == "Test"

    async def test_generate_replies_provider_error(self, generator, mock_ai_provider):
        """Test AIServiceError propagation."""
        mock_ai_provider.generate.side_effect = AIServiceError("Model unavailable")

        with pytest.raises(AIServiceError, match="Model unavailable"):
            await generator.generate_replies(
                incoming_message="Hello",
                recent_messages=[],
                tone_name="Casual",
                tone_system_prompt="Be casual.",
                tone_custom_instructions=None,
                goal=None,
                context_summary=None,
                content_filter=None,
                ai_analysis=None,
                num_suggestions=3,
            )

    async def test_generate_replies_score_clamping(self, generator, mock_ai_provider):
        """Test that scores are clamped to 0-10 range."""
        mock_ai_provider.generate.return_value = json.dumps([
            {"reply": "Test", "reasoning": "r", "tone_match": 15, "goal_alignment": -3},
        ])

        result = await generator.generate_replies(
            incoming_message="Hello",
            recent_messages=[],
            tone_name="Casual",
            tone_system_prompt="Be casual.",
            tone_custom_instructions=None,
            goal=None,
            context_summary=None,
            content_filter=None,
            ai_analysis=None,
            num_suggestions=1,
        )

        assert result[0]["tone_match"] == 10  # Clamped from 15
        assert result[0]["goal_alignment"] == 0  # Clamped from -3
