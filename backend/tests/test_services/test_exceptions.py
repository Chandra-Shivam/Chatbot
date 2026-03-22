"""Tests for custom exceptions."""

import pytest
from app.utils.exceptions import (
    ChatAssistanceError,
    NotFoundError,
    ValidationError,
    AIServiceError,
    OCRError,
    ConversationArchivedError,
)


class TestExceptions:
    """Tests for the exception hierarchy."""

    def test_base_error(self):
        err = ChatAssistanceError("test error", 500)
        assert err.message == "test error"
        assert err.status_code == 500
        assert str(err) == "test error"

    def test_not_found_error(self):
        err = NotFoundError("Conversation", "abc-123")
        assert err.status_code == 404
        assert "abc-123" in err.message

    def test_not_found_error_no_id(self):
        err = NotFoundError("Conversation")
        assert err.status_code == 404
        assert "not found" in err.message

    def test_validation_error(self):
        err = ValidationError("Invalid input")
        assert err.status_code == 422
        assert err.message == "Invalid input"

    def test_ai_service_error(self):
        err = AIServiceError("Model offline")
        assert err.status_code == 503

    def test_ocr_error(self):
        err = OCRError("Processing failed")
        assert err.status_code == 500

    def test_conversation_archived_error(self):
        err = ConversationArchivedError("conv-123")
        assert err.status_code == 400
        assert "archived" in err.message
