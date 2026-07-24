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
    corpus (pm-kisan, ayushman-bharat, post-matric-scholarship) and the new
    expansion schemes added in Phase 4.
"""

import re
from typing import Optional


# ---------------------------------------------------------------------------
# Document type detection
# ---------------------------------------------------------------------------

DOC_TYPE_KEYWORDS: dict[str, list[str]] = {
    "aadhaar": ["aadhaar", "आधार", "unique identification", "uidai", "enrollment no"],
    "pan_card": ["permanent account number", "pan card", "income tax department", "ABCDE"],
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
    "disability_certificate": [
        "disability certificate", "विकलांगता प्रमाण पत्र", "benchmark disability",
        "person with disability", "pwd certificate", "udid",
    ],
    "birth_certificate": [
        "birth certificate", "जन्म प्रमाण पत्र", "date of birth certificate",
        "municipal birth",
    ],
    "bank_passbook": [
        "bank passbook", "savings account", "account number", "ifsc",
        "branch code", "बचत खाता",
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

    # Bank account number — relevant for bank_passbook
    if doc_type == "bank_passbook":
        acc_match = re.search(r"(?:account|a/c)\s*(?:no\.?|number)?\s*[:/]?\s*(\d{9,18})", raw_text, re.IGNORECASE)
        if acc_match:
            fields["account_number"] = acc_match.group(1)
        ifsc_match = re.search(r"\b([A-Z]{4}0[A-Z0-9]{6})\b", raw_text.upper())
        if ifsc_match:
            fields["ifsc_code"] = ifsc_match.group(1)

    # UDID number — relevant for disability_certificate
    if doc_type == "disability_certificate":
        udid_match = re.search(r"\b(UDID[:\-\s]?\d+)\b", raw_text, re.IGNORECASE)
        if udid_match:
            fields["udid_number"] = udid_match.group(1)

    return fields


# ---------------------------------------------------------------------------
# Scheme → required documents mapping
# ---------------------------------------------------------------------------

SCHEME_REQUIRED_DOCS: dict[str, list[str]] = {
    "pm-kisan":               ["aadhaar", "land_record"],
    "pm-fasal-bima":          ["aadhaar", "land_record", "bank_passbook"],
    "ayushman-bharat":        ["aadhaar", "ration_card"],
    "janani-suraksha":        ["aadhaar", "ration_card", "bank_passbook"],
    "post-matric-scholarship":["aadhaar", "income_certificate", "caste_certificate"],
    "pre-matric-scholarship": ["aadhaar", "income_certificate", "caste_certificate"],
    "pm-awas-gramin":         ["aadhaar", "ration_card", "bank_passbook"],
    "sukanya-samriddhi":      ["aadhaar", "birth_certificate", "bank_passbook"],
    "pm-mudra":               ["aadhaar", "pan_card", "bank_passbook"],
    "nhfdc-disability-loan":  ["aadhaar", "disability_certificate", "income_certificate"],
}

# Human-readable scheme names (used by frontend dropdown)
SCHEME_LABELS: dict[str, str] = {
    "pm-kisan":               "PM-KISAN",
    "pm-fasal-bima":          "PM Fasal Bima Yojana",
    "ayushman-bharat":        "Ayushman Bharat (PM-JAY)",
    "janani-suraksha":        "Janani Suraksha Yojana",
    "post-matric-scholarship":"Post-Matric Scholarship",
    "pre-matric-scholarship": "Pre-Matric Scholarship (SC/ST)",
    "pm-awas-gramin":         "PM Awas Yojana – Gramin",
    "sukanya-samriddhi":      "Sukanya Samriddhi Yojana",
    "pm-mudra":               "PM MUDRA Yojana",
    "nhfdc-disability-loan":  "NHFDC Disability Loan",
}


def get_missing_documents(scheme_id: str, uploaded_doc_types: list[str]) -> list[str]:
    """Return required doc types that are NOT yet in uploaded_doc_types."""
    required = SCHEME_REQUIRED_DOCS.get(scheme_id, [])
    return [doc for doc in required if doc not in uploaded_doc_types]
