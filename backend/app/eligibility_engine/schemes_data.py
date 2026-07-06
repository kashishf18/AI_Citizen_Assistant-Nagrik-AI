"""
Static structured scheme metadata — Phase 6 Eligibility Engine.

Mirrors the blueprint's `schemes` DB table shape exactly.
When Phase 7 adds Supabase, replace this module's SCHEMES list
with a DB query returning the same dict structure — zero changes
needed in rules.py, ranker.py, or the API layer.

Scheme IDs are consistent across all phases:
  - Phase 2 RAG corpus:   PLACEHOLDER-PM-KISAN.pdf etc.
  - Phase 5 OCR checker:  SCHEME_REQUIRED_DOCS in document_rules.py
  - Phase 6 eligibility:  this file (same IDs)

Income thresholds are sourced from official scheme guidelines as of 2024.
Double-check these against the latest government circulars before production:
  - PM-KISAN:             No income ceiling; land-ownership based.
  - Ayushman Bharat:      SECC 2011 deprivation criteria (no simple income cutoff
                          in reality); ₹2.5L used here as a proxy consistent with
                          the Phase 2 corpus content — verify against actual corpus.
  - Post-Matric:          ₹2.5L/year for SC/ST; up to ₹3.5L for OBC in some states;
                          ₹2.5L used as conservative baseline.
"""

from typing import Optional

SCHEMES: list[dict] = [
    {
        "id": "pm-kisan",
        "name": "PM-KISAN",
        "category": "agriculture",
        "icon": "🌾",
        "min_age": 18,
        "max_age": None,
        "max_income": None,          # No income ceiling; eligibility is land-based
        "eligible_states": None,     # None = all states/UTs
        "requires_farmer": True,
        "requires_land": True,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "₹6,000/year income support for landholding farmer families, "
            "paid in 3 equal installments of ₹2,000."
        ),
        "required_documents": ["aadhaar", "land_record"],
        "official_url": "https://pmkisan.gov.in",
        "source_pdf": "PLACEHOLDER-PM-KISAN.pdf",
    },
    {
        "id": "ayushman-bharat",
        "name": "Ayushman Bharat (PM-JAY)",
        "category": "health",
        "icon": "🏥",
        "min_age": None,
        "max_age": None,
        "max_income": 250000,        # ₹2.5 lakh/year proxy — see module docstring
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "₹5 lakh/year health insurance cover per family for secondary and "
            "tertiary hospitalization, cashless at empanelled hospitals."
        ),
        "required_documents": ["aadhaar", "ration_card"],
        "official_url": "https://pmjay.gov.in",
        "source_pdf": "PLACEHOLDER-Ayushman-Bharat.pdf",
    },
    {
        "id": "post-matric-scholarship",
        "name": "Post-Matric Scholarship",
        "category": "education",
        "icon": "🎓",
        "min_age": 16,
        "max_age": 30,
        "max_income": 250000,        # ₹2.5 lakh/year — see module docstring
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": True,
        "requires_disability": False,
        "benefit_summary": (
            "Tuition fees and maintenance allowance for SC/ST/OBC/EWS students "
            "studying post-matriculation courses at government/recognised institutions."
        ),
        "required_documents": ["aadhaar", "income_certificate", "caste_certificate"],
        "official_url": "https://scholarships.gov.in",
        "source_pdf": "PLACEHOLDER-Post-Matric-Scholarship.pdf",
    },
]


def get_scheme_by_id(scheme_id: str) -> Optional[dict]:
    """Return scheme dict by ID, or None if not found."""
    return next((s for s in SCHEMES if s["id"] == scheme_id), None)


def get_all_schemes() -> list[dict]:
    return list(SCHEMES)
