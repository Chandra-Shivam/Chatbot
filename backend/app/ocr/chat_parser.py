"""Chat message parser — converts OCR text blocks into structured messages."""

from app.utils.logging import get_logger

logger = get_logger(__name__)


class ChatParser:
    """Parses OCR text blocks into incoming/outgoing chat messages.

    Uses spatial positioning (left vs right alignment) to determine message sender.
    Messages on the left side of the screen are "incoming" (from the other person).
    Messages on the right side are "outgoing" (from the user).
    """

    # Threshold: if a text block's center_x is past this fraction of image width,
    # it's considered right-aligned (outgoing)
    RIGHT_THRESHOLD = 0.55

    # Vertical gap in pixels that indicates a new message vs continuation
    NEW_MESSAGE_GAP = 30

    def parse(self, text_blocks: list[dict], image_width: int) -> list[dict]:
        """Parse OCR text blocks into chat messages.

        Args:
            text_blocks: List of dicts with 'text', 'center_x', 'center_y', 'bbox', 'confidence'
            image_width: Width of the original image in pixels

        Returns:
            List of dicts with 'role' ('incoming'|'outgoing') and 'content'
        """
        if not text_blocks:
            return []

        messages = []
        current_message: dict | None = None
        prev_y = 0

        for block in text_blocks:
            text = block["text"].strip()
            if not text:
                continue

            # Skip common UI elements
            if self._is_ui_element(text):
                continue

            center_x = block["center_x"]
            center_y = block["center_y"]

            # Determine if this is incoming (left) or outgoing (right)
            is_right = center_x > (image_width * self.RIGHT_THRESHOLD)
            role = "outgoing" if is_right else "incoming"

            # Check if this is a continuation of the current message
            # (same side, close vertical proximity)
            y_gap = abs(center_y - prev_y)
            is_continuation = (
                current_message is not None
                and current_message["role"] == role
                and y_gap < self.NEW_MESSAGE_GAP
            )

            if is_continuation:
                current_message["content"] += " " + text
            else:
                # Save previous message
                if current_message and current_message["content"].strip():
                    messages.append(current_message)
                # Start new message
                current_message = {"role": role, "content": text}

            prev_y = center_y

        # Don't forget the last message
        if current_message and current_message["content"].strip():
            messages.append(current_message)

        return messages

    @staticmethod
    def _is_ui_element(text: str) -> bool:
        """Filter out common chat app UI elements that aren't message content."""
        ui_patterns = [
            "delivered",
            "read",
            "typing...",
            "online",
            "last seen",
            "today",
            "yesterday",
            "am",
            "pm",
        ]

        text_lower = text.lower().strip()

        # Skip very short text that's likely a timestamp or UI label
        if len(text_lower) <= 2:
            return True

        # Skip timestamps (patterns like "10:30", "2:45 PM")
        if any(c.isdigit() for c in text_lower) and ":" in text_lower and len(text_lower) < 10:
            return True

        return text_lower in ui_patterns
