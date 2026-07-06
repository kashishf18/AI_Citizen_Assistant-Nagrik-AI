import base64
try:
    from app.core.llm_client import gemini_vision_call
except ImportError:
    # We will implement gemini_vision_call in step 4
    async def gemini_vision_call(*args, **kwargs):
        raise NotImplementedError()

import pytesseract
from PIL import Image
import io

async def ocr_page_image(image_bytes: bytes, use_llm_ocr: bool = False) -> str:
    if use_llm_ocr:
        try:
            b64 = base64.b64encode(image_bytes).decode()
            prompt = "Transcribe all visible text in this image exactly, preserving Hindi/Devanagari script accurately. Return only the transcribed text."
            return await gemini_vision_call(prompt, image_b64=b64)
        except Exception:
            pass  # fall through to Tesseract

    img = Image.open(io.BytesIO(image_bytes))
    return pytesseract.image_to_string(img, lang="hin+eng")
