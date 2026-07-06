"""
OCR text extractor for Phase 5: Document Completeness Checker.

Tech choice: pytesseract (wraps Google's Tesseract OCR engine) with eng+hin language data.

Tradeoffs vs EasyOCR:
  - pytesseract PROS: lightweight (no PyTorch), fast cold-start, simpler install, fine for
    structured ID-card layouts where text is printed in clear fonts.
  - pytesseract CONS: weaker on handwritten text, degraded accuracy on highly skewed/blurry
    photos, lower raw accuracy on complex Devanagari compared to EasyOCR's deep-learning approach.
  - EasyOCR would be the better pick if Indic-script accuracy is the top priority and the
    added ~1–2GB PyTorch wheel size and GPU overhead are acceptable (Phase 6 stretch goal).

System-level dependencies (not installable via pip):
    sudo apt-get install tesseract-ocr tesseract-ocr-hin
  OR on Windows: install from https://github.com/UB-Mannheim/tesseract/wiki and add to PATH.
  See README.md for full setup instructions.

Privacy: extract_text() works entirely in memory from bytes — no file is written to disk.
"""

try:
    import pytesseract
    from PIL import Image
    PYTESSERACT_AVAILABLE = True
except ImportError:
    PYTESSERACT_AVAILABLE = False

import io
import logging
import asyncio
from app.core.config import settings

logger = logging.getLogger(__name__)


def extract_text(image_bytes: bytes) -> str:
    """
    Run OCR on raw image bytes, return extracted raw text (English + Hindi).

    Phase 5 privacy constraint: operates entirely in memory from bytes.
    No temporary files are written; the caller never needs to clean up.
    Returns empty string gracefully if pytesseract is not installed or fails.
    """
    if not PYTESSERACT_AVAILABLE:
        logger.warning(
            "pytesseract or Pillow not installed — returning empty OCR result. "
            "Install: pip install pytesseract Pillow && apt-get install tesseract-ocr tesseract-ocr-hin"
        )
        return ""

    try:
        # Phase 9: LLM OCR fallback
        if getattr(settings, "ENABLE_LLM_OCR", False):
            try:
                from app.scripts.ocr_fallback import ocr_page_image
                import nest_asyncio
                nest_asyncio.apply()
                loop = asyncio.get_event_loop()
                text = loop.run_until_complete(ocr_page_image(image_bytes, use_llm_ocr=True))
                return text
            except Exception as e:
                logger.warning(f"LLM OCR failed, falling back to tesseract: {e}")

        image = Image.open(io.BytesIO(image_bytes))
        # Grayscale conversion improves accuracy on phone-camera photos of documents
        # by normalising uneven lighting without altering the character shapes.
        image = image.convert("L")

        # Attempt eng+hin first; fall back to eng-only if Hindi language data is missing.
        try:
            text = pytesseract.image_to_string(image, lang="eng+hin")
        except pytesseract.TesseractError:
            logger.warning("tesseract-ocr-hin not installed; falling back to eng-only OCR")
            text = pytesseract.image_to_string(image, lang="eng")

        return text

    except Exception as exc:  # noqa: BLE001
        logger.error("OCR extraction failed: %s", exc)
        return ""
