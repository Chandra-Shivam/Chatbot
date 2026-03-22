"""Background tasks for OCR processing."""

from app.tasks.celery_app import celery_app
from app.utils.logging import get_logger

logger = get_logger(__name__)


@celery_app.task(bind=True, name="app.tasks.ocr_tasks.process_screenshot")
def process_screenshot_task(self, image_data: bytes, conversation_id: str) -> dict:
    """Process a screenshot in the background via Celery.

    Args:
        image_data: Raw image bytes
        conversation_id: UUID of the conversation

    Returns:
        OCR result dict with raw_text, text_blocks, parsed_messages
    """
    from app.ocr.processor import OCRProcessor

    logger.info("Processing screenshot", conversation_id=conversation_id, task_id=self.request.id)

    try:
        processor = OCRProcessor()
        result = processor.process_screenshot(image_data)
        logger.info(
            "Screenshot processed",
            conversation_id=conversation_id,
            message_count=len(result["parsed_messages"]),
        )
        return result
    except Exception as e:
        logger.error("Screenshot processing failed", error=str(e), conversation_id=conversation_id)
        raise
