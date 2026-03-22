"""Custom exception hierarchy for ChatAssistance."""


class ChatAssistanceError(Exception):
    """Base exception for all application errors."""

    def __init__(self, message: str = "An unexpected error occurred", status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class NotFoundError(ChatAssistanceError):
    """Resource not found."""

    def __init__(self, resource: str = "Resource", resource_id: str = ""):
        msg = f"{resource} not found"
        if resource_id:
            msg = f"{resource} with id '{resource_id}' not found"
        super().__init__(message=msg, status_code=404)


class ValidationError(ChatAssistanceError):
    """Input validation error."""

    def __init__(self, message: str = "Validation error"):
        super().__init__(message=message, status_code=422)


class AIServiceError(ChatAssistanceError):
    """AI service (vLLM/Ollama) error."""

    def __init__(self, message: str = "AI service error"):
        super().__init__(message=message, status_code=503)


class OCRError(ChatAssistanceError):
    """OCR processing error."""

    def __init__(self, message: str = "OCR processing failed"):
        super().__init__(message=message, status_code=500)


class ConversationArchivedError(ChatAssistanceError):
    """Attempting to modify an archived conversation."""

    def __init__(self, conversation_id: str = ""):
        msg = "Cannot modify an archived conversation"
        if conversation_id:
            msg = f"Conversation '{conversation_id}' is archived and cannot be modified"
        super().__init__(message=msg, status_code=400)
