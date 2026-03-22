"""Image preprocessing for better OCR accuracy on chat screenshots."""

from io import BytesIO
from PIL import Image, ImageEnhance, ImageFilter


def preprocess_screenshot(image_bytes: bytes) -> Image.Image:
    """Preprocess a chat screenshot for optimal OCR extraction.

    Steps:
    1. Open and convert to RGB
    2. Resize to standard width (preserving aspect ratio)
    3. Enhance contrast
    4. Sharpen text edges
    5. Remove noise
    """
    img = Image.open(BytesIO(image_bytes)).convert("RGB")

    # Resize to standard width for consistent OCR
    target_width = 1080
    if img.width != target_width:
        ratio = target_width / img.width
        new_height = int(img.height * ratio)
        img = img.resize((target_width, new_height), Image.Resampling.LANCZOS)

    # Enhance contrast for better text readability
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(1.3)

    # Sharpen to make text edges clearer
    img = img.filter(ImageFilter.SHARPEN)

    return img


def image_to_bytes(img: Image.Image, format: str = "PNG") -> bytes:
    """Convert PIL Image back to bytes."""
    buffer = BytesIO()
    img.save(buffer, format=format)
    return buffer.getvalue()
