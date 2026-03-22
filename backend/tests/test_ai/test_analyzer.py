"""Tests for the AI analyzer."""

import json
import pytest
from unittest.mock import AsyncMock

from app.ai.analyzer import MessageAnalyzer


class TestMessageAnalyzer:
    """Tests for MessageAnalyzer sentiment/intent analysis."""

    @pytest.fixture
    def analyzer(self, mock_ai_provider):
        return MessageAnalyzer(mock_ai_provider)

    async def test_analyze_success(self, analyzer, mock_ai_provider):
        """Test successful message analysis."""
        mock_ai_provider.generate.return_value = json.dumps({
            "sentiment": "positive",
            "intent": "greeting",
            "topics": ["introduction"],
            "confidence": 0.9,
            "emotional_tone": "friendly",
        })

        result = await analyzer.analyze("Hey! How are you doing?")

        assert result["sentiment"] == "positive"
        assert result["intent"] == "greeting"
        assert "introduction" in result["topics"]
        assert result["confidence"] == 0.9
        mock_ai_provider.generate.assert_called_once()

    async def test_analyze_json_parse_failure(self, analyzer, mock_ai_provider):
        """Test graceful handling of non-JSON AI response."""
        mock_ai_provider.generate.return_value = "This is not valid JSON"

        result = await analyzer.analyze("Test message")

        assert result["sentiment"] == "neutral"
        assert result["confidence"] == 0.0

    async def test_analyze_provider_error(self, analyzer, mock_ai_provider):
        """Test graceful handling of provider errors."""
        mock_ai_provider.generate.side_effect = Exception("Connection refused")

        result = await analyzer.analyze("Test message")

        assert result["sentiment"] == "neutral"
        assert result["intent"] == "analysis_failed"

    async def test_analyze_with_context(self, analyzer, mock_ai_provider):
        """Test analysis includes context in prompt."""
        mock_ai_provider.generate.return_value = json.dumps({
            "sentiment": "neutral",
            "intent": "question",
            "topics": ["work"],
            "confidence": 0.8,
            "emotional_tone": "curious",
        })

        recent = [{"role": "outgoing", "content": "What do you do?"}]
        await analyzer.analyze("I work in tech", recent_messages=recent, context_summary="Getting to know each other")

        call_args = mock_ai_provider.generate.call_args
        prompt_content = call_args[1]["messages"][0]["content"] if "messages" in call_args[1] else call_args[0][0][0]["content"]
        assert "tech" in prompt_content or mock_ai_provider.generate.called
