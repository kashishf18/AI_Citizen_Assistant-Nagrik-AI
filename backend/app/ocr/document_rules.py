"""
Document type detection heuristics and field extraction regexes — Phase 5.

Design notes:
  - Detection is keyword-based on the raw OCR text. False positives are possible
    (e.g. a letter mentioning "aadhaar" will match as doc_type="aadhaar"). This is
    acceptable for Phase 5's completeness-checking use-case — we are not verifying
    authenticity, only detecting likely document type to guide gap analysis.
  - Field extraction uses conservative regexes; they will miss edge cases (e.g.
    Aadhaar numbers printed without spaces, or dates in non-standard formats).
    Missing fields → fewer keys in extracted_fields dict, not an error.
  - SCHEME_REQUIRED_DOCS: scheme IDs match the PLACEHOLDER-*.pdf names from Phase 2
    corpus (pm-kisan, ayushman-bharat, post-matric-scholarship).
"""

import re
from typing import Optional


# ---------------------------------------------------------------------------
# Document type detection
# ---------------------------------------------------------------------------

DOC_TYPE_KEYWORDS: dict[str, list[str]] = {
    "aadhaar": ["aadhaar", "आधार", "unique identification", "uidai", "enrollment no"],
    "income_certificate": [
        "income certificate", "आय प्रमाण पत्र", "annual income",
        "वार्षिक आय", "certificate of income",
    ],
    "land_record": [
        "land record", "khatauni", "khasra", "भूमि अभिलेख", "जमाबंदी",
        "patta", "survey number", "record of rights",
    ],
    "ration_card": ["ration card", "राशन कार्ड", "pds", "fair price shop", "nfsa"],
    "caste_certificate": [
        "caste certificate", "जाति प्रमाण पत्र", "scheduled caste",
        "scheduled tribe", "other backward class", "obc certificate",
    ],
}


def detect_doc_type(raw_text: str) -> Optional[str]:
    """
    Return the most-likely document type string or None if no keyword matched.
    Matching is case-insensitive; first match wins (order of dict matters).
    """
    text_lower = raw_text.lower()
    for doc_type, keywords in DOC_TYPE_KEYWORDS.items():
        if any(kw.lower() in text_lower for kw in keywords):
            return doc_type
    return None


# ---------------------------------------------------------------------------
# Field extraction
# ---------------------------------------------------------------------------

def extract_fields(raw_text: str, doc_type: Optional[str]) -> dict:
    """
    Extract structured key-value pairs from OCR text using regex heuristics.
    Returns only fields that were actually found — empty dict is valid output.
    """
    fields: dict[str, str] = {}

    # Aadhaar: 12 digits, optionally grouped in 4s with spaces or hyphens
    aadhaar_match = re.search(r"\b(\d{4}[\s-]?\d{4}[\s-]?\d{4})\b", raw_text)
    if aadhaar_match:
        fields["aadhaar_number"] = re.sub(r"[\s-]", "", aadhaar_match.group(1))

    # PAN: 5 uppercase letters, 4 digits, 1 uppercase letter
    pan_match = re.search(r"\b([A-Z]{5}\d{4}[A-Z])\b", raw_text.upper())
    if pan_match:
        fields["pan_number"] = pan_match.group(1)

    # Date of birth: DD/MM/YYYY or DD-MM-YYYY (also matches DOI on Aadhaar)
    dob_match = re.search(r"\b(\d{2}[/\-]\d{2}[/\-]\d{4})\b", raw_text)
    if dob_match:
        fields["date_of_birth"] = dob_match.group(1)

    # Name (rough heuristic: "Name:" or "नाम:" followed by capitalised words)
    name_match = re.search(
        r"(?:Name|नाम)\s*[:/]?\s*([A-Z][A-Za-z\s]{2,40})", raw_text
    )
    if name_match:
        fields["name"] = name_match.group(1).strip()

    # Income amount — only relevant for income_certificate
    if doc_type == "income_certificate":
        income_match = re.search(r"(?:₹|Rs\.?)\s*([\d,]+)", raw_text)
        if income_match:
            fields["annual_income"] = income_match.group(1).replace(",", "")

    # Khasra / survey number — only relevant for land_record
    if doc_type == "land_record":
        khasra_match = re.search(
            r"(?:khasra|survey)\s*(?:no\.?|number)?\s*[:/]?\s*(\w+)", raw_text, re.IGNORECASE
        )
        if khasra_match:
            fields["khasra_number"] = khasra_match.group(1)

    return fields


# ---------------------------------------------------------------------------
# Scheme → required documents mapping
# ---------------------------------------------------------------------------

# Scheme IDs are matched to the corpus PLACEHOLDER PDFs from Phase 2:
#   PLACEHOLDER-PM-KISAN.pdf          → "pm-kisan"
#   PLACEHOLDER-AYUSHMAN-BHARAT.pdf   → "ayushman-bharat"
#   PLACEHOLDER-POST-MATRIC.pdf       → "post-matric-scholarship"
#
# Phase 6's eligibility engine may replace this static dict with a live DB query.

SCHEME_REQUIRED_DOCS: dict[str, list[str]] = {
    "pm-kisan": ["aadhaar", "land_record"],
    "ayushman-bharat": ["aadhaar", "ration_card"],
    "post-matric-scholarship": ["aadhaar", "income_certificate", "caste_certificate"],
}

# Human-readable scheme names (used by frontend dropdown)
SCHEME_LABELS: dict[str, str] = {
    "pm-kisan": "PM-KISAN",
    "ayushman-bharat": "Ayushman Bharat",
    "post-matric-scholarship": "Post-Matric Scholarship",
}


def get_missing_documents(scheme_id: str, uploaded_doc_types: list[str]) -> list[str]:
    """Return required doc types that are NOT yet in uploaded_doc_types."""
    required = SCHEME_REQUIRED_DOCS.get(scheme_id, [])
    return [doc for doc in required if doc not in uploaded_doc_types]
