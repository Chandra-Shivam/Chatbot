"""Tests for the OCR chat parser."""

import pytest
from app.ocr.chat_parser import ChatParser


class TestChatParser:
    """Tests for ChatParser message extraction from OCR data."""

    @pytest.fixture
    def parser(self):
        return ChatParser()

    def test_parse_basic_messages(self, parser):
        """Test parsing left/right aligned text blocks."""
        text_blocks = [
            {"text": "Hey there!", "center_x": 200, "center_y": 100, "bbox": [], "confidence": 0.95},
            {"text": "Hi! How are you?", "center_x": 800, "center_y": 200, "bbox": [], "confidence": 0.92},
            {"text": "I'm doing great!", "center_x": 200, "center_y": 300, "bbox": [], "confidence": 0.90},
        ]

        result = parser.parse(text_blocks, image_width=1080)

        assert len(result) == 3
        assert result[0]["role"] == "incoming"
        assert result[0]["content"] == "Hey there!"
        assert result[1]["role"] == "outgoing"
        assert result[1]["content"] == "Hi! How are you?"
        assert result[2]["role"] == "incoming"

    def test_parse_empty(self, parser):
        """Test parsing empty text blocks."""
        assert parser.parse([], image_width=1080) == []

    def test_parse_filters_timestamps(self, parser):
        """Test that timestamps are filtered out."""
        text_blocks = [
            {"text": "10:30", "center_x": 500, "center_y": 50, "bbox": [], "confidence": 0.9},
            {"text": "Hello!", "center_x": 200, "center_y": 100, "bbox": [], "confidence": 0.9},
        ]

        result = parser.parse(text_blocks, image_width=1080)

        assert len(result) == 1
        assert result[0]["content"] == "Hello!"

    def test_parse_filters_ui_elements(self, parser):
        """Test that common UI text is filtered."""
        text_blocks = [
            {"text": "Delivered", "center_x": 800, "center_y": 50, "bbox": [], "confidence": 0.9},
            {"text": "online", "center_x": 500, "center_y": 20, "bbox": [], "confidence": 0.9},
            {"text": "Real message here", "center_x": 200, "center_y": 100, "bbox": [], "confidence": 0.9},
        ]

        result = parser.parse(text_blocks, image_width=1080)

        assert len(result) == 1
        assert result[0]["content"] == "Real message here"

    def test_parse_merges_continuation(self, parser):
        """Test that vertically close same-side blocks merge into one message."""
        text_blocks = [
            {"text": "This is the first line", "center_x": 200, "center_y": 100, "bbox": [], "confidence": 0.9},
            {"text": "and this continues", "center_x": 200, "center_y": 115, "bbox": [], "confidence": 0.9},
        ]

        result = parser.parse(text_blocks, image_width=1080)

        assert len(result) == 1
        assert result[0]["content"] == "This is the first line and this continues"

    def test_parse_separates_different_sides(self, parser):
        """Test that blocks on different sides become different messages."""
        text_blocks = [
            {"text": "From them", "center_x": 200, "center_y": 100, "bbox": [], "confidence": 0.9},
            {"text": "From me", "center_x": 800, "center_y": 110, "bbox": [], "confidence": 0.9},
        ]

        result = parser.parse(text_blocks, image_width=1080)

        assert len(result) == 2
        assert result[0]["role"] == "incoming"
        assert result[1]["role"] == "outgoing"

    def test_is_ui_element(self):
        """Test UI element detection."""
        assert ChatParser._is_ui_element("Delivered") is True
        assert ChatParser._is_ui_element("10:30") is True
        assert ChatParser._is_ui_element("AB") is True  # Too short
        assert ChatParser._is_ui_element("Hello there!") is False
        assert ChatParser._is_ui_element("Real message") is False
