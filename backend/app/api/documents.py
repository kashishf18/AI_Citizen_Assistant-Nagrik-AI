"""
POST /api/documents/upload — Phase 5: OCR Document Completeness Checker.

Privacy & security design:
  - Files are read into memory only; no bytes are written to disk or DB.
  - extract_text() is called directly on in-memory bytes (see ocr/extractor.py).
  - No PII extracted from documents is logged or persisted.
  - Phase 7 (auth + Supabase) will add optional persistence of doc metadata
    (not raw content) once users have authenticated accounts.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Form, HTTPException, UploadFile, File, Request
from pydantic import BaseModel
from app.core.limiter import limiter

from app.ocr.extractor import extract_text
from app.ocr.document_rules import (
    detect_doc_type,
    extract_fields,
    get_missing_documents,
    SCHEME_REQUIRED_DOCS,
    SCHEME_LABELS,
)

router = APIRouter(prefix="/api/documents", tags=["documents"])
logger = logging.getLogger(__name__)

MAX_FILE_SIZE_MB = 8
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}

# Disclaimer text — must be included in every response and displayed in the UI.
COMPLETENESS_DISCLAIMER = (
    "This only checks document completeness — "
    "it does not verify authenticity or guarantee eligibility."
)


class UploadResponse(BaseModel):
    detected_doc_type: Optional[str]
    extracted_fields: dict
    missing_documents: list[str]
    disclaimer: str


class SchemesResponse(BaseModel):
    schemes: dict[str, str]  # {scheme_id: label}
    required_docs: dict[str, list[str]]  # {scheme_id: [doc_types]}


@router.get("/schemes", response_model=SchemesResponse)
async def list_schemes() -> SchemesResponse:
    """Return the available schemes and their required document types."""
    return SchemesResponse(schemes=SCHEME_LABELS, required_docs=SCHEME_REQUIRED_DOCS)


@router.post("/upload", response_model=UploadResponse)
@limiter.limit("20/minute")
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    scheme_id: str = Form(...),
    already_uploaded: str = Form(""),  # comma-separated doc_types uploaded this session
) -> UploadResponse:
    """
    Accept an image upload, run OCR in-memory, return detected doc type + extracted
    fields + missing-document gap analysis for the requested scheme.

    Phase 5 constraint: no file or extracted data is written to disk or DB.
    The uploaded bytes are processed and immediately discarded after this function returns.
    """
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Allowed: JPEG, PNG, WebP.",
        )

    contents = await file.read()

    if len(contents) > MAX_FILE_SIZE_MB * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum allowed size is {MAX_FILE_SIZE_MB} MB.",
        )

    if scheme_id not in SCHEME_REQUIRED_DOCS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown scheme_id '{scheme_id}'. Valid options: {list(SCHEME_REQUIRED_DOCS)}.",
        )

    # --- OCR pipeline (fully in-memory) ---
    logger.info("Running OCR on uploaded file (scheme=%s, size=%d bytes)", scheme_id, len(contents))
    raw_text = extract_text(contents)  # bytes → str, no disk I/O

    doc_type = detect_doc_type(raw_text)
    fields = extract_fields(raw_text, doc_type)

    # Build the running list of uploaded doc types for this session
    uploaded_so_far = [d.strip() for d in already_uploaded.split(",") if d.strip()]
    if doc_type and doc_type not in uploaded_so_far:
        uploaded_so_far.append(doc_type)

    missing = get_missing_documents(scheme_id, uploaded_so_far)

    logger.info(
        "OCR result: doc_type=%s, fields=%s, missing=%s",
        doc_type, list(fields.keys()), missing,
    )

    # contents is a local variable; it goes out of scope here and is GC'd.
    # No explicit del needed, but included for clarity on the privacy intent.
    del contents

    return UploadResponse(
        detected_doc_type=doc_type,
        extracted_fields=fields,
        missing_documents=missing,
        disclaimer=COMPLETENESS_DISCLAIMER,
    )
