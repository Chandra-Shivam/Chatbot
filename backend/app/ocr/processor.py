"""OCR processor — extracts text from chat screenshots using PaddleOCR."""

import numpy as np
from PIL import Image

from app.ocr.preprocessor import preprocess_screenshot
from app.ocr.chat_parser import ChatParser
from app.utils.logging import get_logger
from app.utils.exceptions import OCRError

logger = get_logger(__name__)

# Lazy-load PaddleOCR to avoid import overhead when not needed
_ocr_instance = None


def _get_ocr():
    """Lazy-initialize PaddleOCR."""
    global _ocr_instance
    if _ocr_instance is None:
        try:
            from paddleocr import PaddleOCR
            _ocr_instance = PaddleOCR(
                use_angle_cls=True,
                lang="en",
                show_log=False,
                use_gpu=False,
            )
        except ImportError:
            logger.warning("PaddleOCR not installed, OCR features disabled")
            raise OCRError("PaddleOCR is not installed")
    return _ocr_instance


class OCRProcessor:
    """Extracts text from chat screenshots and parses into messages."""

    def __init__(self) -> None:
        self.parser = ChatParser()

    def process_screenshot(self, image_bytes: bytes) -> dict:
        """Process a screenshot and return extracted text and parsed messages.

        Returns:
            {
                "raw_text": "Full extracted text",
                "text_blocks": [{"text": "...", "bbox": [...], "confidence": 0.95}],
                "parsed_messages": [{"role": "incoming"|"outgoing", "content": "..."}]
            }
        """
        try:
            # Preprocess the image
            img = preprocess_screenshot(image_bytes)
            img_array = np.array(img)

            # Run OCR
            ocr = _get_ocr()
            results = ocr.ocr(img_array, cls=True)

            if not results or not results[0]:
                return {
                    "raw_text": "",
                    "text_blocks": [],
                    "parsed_messages": [],
                }

            # Extract text blocks with position info
            text_blocks = []
            for line in results[0]:
                bbox = line[0]  # [[x1,y1], [x2,y2], [x3,y3], [x4,y4]]
                text = line[1][0]
                confidence = float(line[1][1])

                text_blocks.append({
                    "text": text,
                    "bbox": bbox,
                    "confidence": confidence,
                    "center_x": sum(p[0] for p in bbox) / 4,
                    "center_y": sum(p[1] for p in bbox) / 4,
                })

            # Sort by vertical position
            text_blocks.sort(key=lambda b: b["center_y"])

            # Build raw text
            raw_text = "\n".join(b["text"] for b in text_blocks)

            # Parse into chat messages
            parsed_messages = self.parser.parse(text_blocks, img.width)

            return {
                "raw_text": raw_text,
                "text_blocks": [
                    {"text": b["text"], "bbox": b["bbox"], "confidence": b["confidence"]}
                    for b in text_blocks
                ],
                "parsed_messages": parsed_messages,
            }

        except OCRError:
            raise
        except Exception as e:
            logger.error("OCR processing failed", error=str(e))
            raise OCRError(f"Failed to process screenshot: {e}") from e
