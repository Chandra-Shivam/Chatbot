"""Tests for the AI prompt factory."""

import pytest
from app.ai.prompt.factory import PromptFactory


class TestPromptFactory:
    """Tests for PromptFactory prompt construction."""

    def test_build_reply_prompt_basic(self):
        """Test basic reply prompt construction."""
        result = PromptFactory.build_reply_prompt(
            incoming_message="Hey, how are you?",
            recent_messages=[],
            tone_name="Professional",
            tone_system_prompt="Be formal and clear.",
            tone_custom_instructions=None,
            goal="Build a business relationship",
            context_summary=None,
            content_filter=None,
            ai_analysis=None,
            num_suggestions=3,
        )

        assert isinstance(result, list)
        assert len(result) == 1
        assert result[0]["role"] == "system"
        assert "Hey, how are you?" in result[0]["content"]
        assert "Professional" in result[0]["content"]
        assert "Build a business relationship" in result[0]["content"]
        assert "3" in result[0]["content"]

    def test_build_reply_prompt_with_context(self):
        """Test prompt includes context summary and recent messages."""
        messages = [
            {"role": "incoming", "content": "Hi there!"},
            {"role": "outgoing", "content": "Hello, nice to meet you."},
        ]

        result = PromptFactory.build_reply_prompt(
            incoming_message="What do you do for work?",
            recent_messages=messages,
            tone_name="Casual",
            tone_system_prompt="Be relaxed and friendly.",
            tone_custom_instructions="Use emojis occasionally.",
            goal=None,
            context_summary="Just met, exchanging introductions.",
            content_filter=None,
            ai_analysis={"sentiment": "positive", "intent": "getting to know", "topics": ["work"]},
            num_suggestions=3,
        )

        content = result[0]["content"]
        assert "[Them]: Hi there!" in content
        assert "[You]: Hello, nice to meet you." in content
        assert "Just met, exchanging introductions." in content
        assert "Use emojis occasionally." in content
        assert "positive" in content

    def test_build_reply_prompt_with_content_filter(self):
        """Test prompt includes content filter rules."""
        result = PromptFactory.build_reply_prompt(
            incoming_message="Test message",
            recent_messages=[],
            tone_name="Professional",
            tone_system_prompt="Be formal.",
            tone_custom_instructions=None,
            goal=None,
            context_summary=None,
            content_filter={"profanity": "none", "formality": "high"},
            ai_analysis=None,
            num_suggestions=2,
        )

        content = result[0]["content"]
        assert "profanity" in content
        assert "formality" in content

    def test_build_analysis_prompt(self):
        """Test analysis prompt construction."""
        result = PromptFactory.build_analysis_prompt(
            message="I'm really excited about this opportunity!",
            recent_messages=[{"role": "outgoing", "content": "Would you like to join?"}],
            context_summary="Discussing a job opportunity.",
        )

        assert len(result) == 1
        assert result[0]["role"] == "user"
        assert "excited" in result[0]["content"]
        assert "Discussing a job opportunity." in result[0]["content"]

    def test_build_summarize_prompt(self):
        """Test summarize prompt construction."""
        messages = [
            {"role": "incoming", "content": "Hi!"},
            {"role": "outgoing", "content": "Hello!"},
            {"role": "incoming", "content": "How's your day?"},
        ]

        result = PromptFactory.build_summarize_prompt(
            new_messages=messages,
            previous_summary="Started a casual conversation.",
        )

        content = result[0]["content"]
        assert "Started a casual conversation." in content
        assert "[Them]: Hi!" in content

    def test_format_messages_empty(self):
        """Test formatting empty message list."""
        result = PromptFactory._format_messages([])
        assert result == ""

    def test_format_messages_roles(self):
        """Test message formatting with different roles."""
        messages = [
            {"role": "incoming", "content": "Hello"},
            {"role": "outgoing", "content": "Hi"},
            {"role": "system", "content": "System note"},
        ]
        result = PromptFactory._format_messages(messages)
        assert "[Them]: Hello" in result
        assert "[You]: Hi" in result
        assert "[system]: System note" in result
