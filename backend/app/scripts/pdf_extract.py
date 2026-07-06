import pdfplumber
import fitz  # PyMuPDF
from app.scripts.ocr_fallback import ocr_page_image
import asyncio

def extract_text_from_pdf(path: str) -> list[dict]:
    """Returns [{'page': int, 'text': str, 'method': str}]"""
    pages = []

    # Attempt 1: pdfplumber (best for tables/columns)
    try:
        with pdfplumber.open(path) as pdf:
            for i, page in enumerate(pdf.pages):
                text = page.extract_text() or ""
                if len(text.strip()) > 20:
                    pages.append({"page": i, "text": text, "method": "pdfplumber"})
                else:
                    pages.append(None)  # mark for fallback
    except Exception:
        pages = [None]  # force full fallback

    # Attempt 2: PyMuPDF for any page that failed
    doc = fitz.open(path)
    for i, p in enumerate(pages):
        if p is None:
            text = doc[i].get_text().strip()
            if len(text) > 20:
                pages[i] = {"page": i, "text": text, "method": "pymupdf"}

    # Attempt 3: OCR fallback for still-empty pages (scanned images)
    for i, p in enumerate(pages):
        if p is None:
            img = doc[i].get_pixmap(dpi=300)
            # ocr_page_image is async, but we are in a sync function here.
            # In build_index.py this will block if run in event loop. We will run it via asyncio.run
            try:
                loop = asyncio.get_event_loop()
            except RuntimeError:
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
            
            if loop.is_running():
                import nest_asyncio
                nest_asyncio.apply()
            
            text = loop.run_until_complete(ocr_page_image(img.tobytes("png")))
            pages[i] = {"page": i, "text": text, "method": "ocr"}

    return [p for p in pages if p and p["text"].strip()]
