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

Income thresholds sourced from official scheme guidelines (2024).
Double-check against the latest government circulars before production.
"""

from typing import Optional

SCHEMES: list[dict] = [
    # ── Agriculture ─────────────────────────────────────────────────────────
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
        "id": "pm-fasal-bima",
        "name": "PM Fasal Bima Yojana",
        "category": "agriculture",
        "icon": "🌱",
        "min_age": 18,
        "max_age": None,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": True,
        "requires_land": True,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Crop insurance covering losses due to natural calamities, pests & diseases. "
            "Premium as low as 1.5% for Rabi crops and 2% for Kharif crops."
        ),
        "required_documents": ["aadhaar", "land_record", "bank_passbook"],
        "official_url": "https://pmfby.gov.in",
        "source_pdf": "PLACEHOLDER-PM-FASAL-BIMA.pdf",
    },
    # ── Health ───────────────────────────────────────────────────────────────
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
        "id": "janani-suraksha",
        "name": "Janani Suraksha Yojana",
        "category": "health",
        "icon": "👶",
        "min_age": None,
        "max_age": None,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Cash assistance to BPL pregnant women for institutional delivery. "
            "₹1,400 in Low Performing States, ₹700 in High Performing States."
        ),
        "required_documents": ["aadhaar", "ration_card", "bank_passbook"],
        "official_url": "https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309",
        "source_pdf": "PLACEHOLDER-JANANI-SURAKSHA.pdf",
    },
    # ── Education ────────────────────────────────────────────────────────────
    {
        "id": "post-matric-scholarship",
        "name": "Post-Matric Scholarship",
        "category": "education",
        "icon": "🎓",
        "min_age": 16,
        "max_age": 30,
        "max_income": 250000,        # ₹2.5 lakh/year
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
    {
        "id": "pre-matric-scholarship",
        "name": "Pre-Matric Scholarship (SC/ST)",
        "category": "education",
        "icon": "📚",
        "min_age": 9,
        "max_age": 18,
        "max_income": 250000,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": True,
        "requires_disability": False,
        "benefit_summary": (
            "Scholarships for SC/ST students studying in classes 9 and 10 to "
            "cover maintenance allowance and study fees."
        ),
        "required_documents": ["aadhaar", "income_certificate", "caste_certificate"],
        "official_url": "https://scholarships.gov.in",
        "source_pdf": "PLACEHOLDER-Pre-Matric-Scholarship.pdf",
    },
    # ── Housing ──────────────────────────────────────────────────────────────
    {
        "id": "pm-awas-gramin",
        "name": "PM Awas Yojana – Gramin",
        "category": "housing",
        "icon": "🏠",
        "min_age": 18,
        "max_age": None,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Financial assistance of ₹1.20 lakh (plains) or ₹1.30 lakh (hilly/NE) "
            "for construction of pucca houses for eligible BPL rural families."
        ),
        "required_documents": ["aadhaar", "ration_card", "bank_passbook"],
        "official_url": "https://pmayg.nic.in",
        "source_pdf": "PLACEHOLDER-PM-AWAS-GRAMIN.pdf",
    },
    # ── Women & Child ────────────────────────────────────────────────────────
    {
        "id": "sukanya-samriddhi",
        "name": "Sukanya Samriddhi Yojana",
        "category": "women",
        "icon": "👧",
        "min_age": None,
        "max_age": 10,               # girl child must be below 10 at account opening
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "High-interest (8.2% p.a.) savings scheme for the girl child. "
            "Minimum ₹250/year deposit; tax benefits under Section 80C."
        ),
        "required_documents": ["aadhaar", "birth_certificate", "bank_passbook"],
        "official_url": "https://www.nsiindia.gov.in/(S(yijqixlfmhmlkwqewlm3s145))/InternalPage.aspx?Id_Pk=89",
        "source_pdf": "PLACEHOLDER-SUKANYA-SAMRIDDHI.pdf",
    },
    # ── Employment ───────────────────────────────────────────────────────────
    {
        "id": "pm-mudra",
        "name": "PM MUDRA Yojana",
        "category": "employment",
        "icon": "💼",
        "min_age": 18,
        "max_age": None,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Collateral-free micro enterprise loans: Shishu (up to ₹50,000), "
            "Kishore (₹50,001–₹5 lakh), Tarun (₹5 lakh–₹10 lakh)."
        ),
        "required_documents": ["aadhaar", "pan_card", "bank_passbook"],
        "official_url": "https://mudra.org.in",
        "source_pdf": "PLACEHOLDER-PM-MUDRA.pdf",
    },
    # ── Disability ───────────────────────────────────────────────────────────
    {
        "id": "nhfdc-disability-loan",
        "name": "NHFDC Disability Loan",
        "category": "disability",
        "icon": "♿",
        "min_age": 18,
        "max_age": None,
        "max_income": 300000,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": True,
        "benefit_summary": (
            "Concessional loans up to ₹30 lakh at 5% p.a. for persons with benchmark "
            "disabilities for self-employment, education, and assistive devices."
        ),
        "required_documents": ["aadhaar", "disability_certificate", "income_certificate"],
        "official_url": "https://www.nhfdc.nic.in",
        "source_pdf": "PLACEHOLDER-NHFDC-DISABILITY.pdf",
    },
    # ── Pension ──────────────────────────────────────────────────────────────
    {
        "id": "pm-kisan-maandhan",
        "name": "PM Kisan Maandhan Yojana",
        "category": "pension",
        "icon": "👴",
        "min_age": 18,
        "max_age": 40,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": True,
        "requires_land": True,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Assured monthly pension of ₹3,000 after attaining the age of 60 years "
            "for Small and Marginal Farmers (SMF)."
        ),
        "required_documents": ["aadhaar", "bank_passbook", "land_record"],
        "official_url": "https://maandhan.in",
        "source_pdf": "PLACEHOLDER-PM-KISAN-MAANDHAN.pdf",
    },
    {
        "id": "ignoaps",
        "name": "Indira Gandhi National Old Age Pension Scheme",
        "category": "pension",
        "icon": "👵",
        "min_age": 60,
        "max_age": None,
        "max_income": None, # Targeted at BPL
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": (
            "Monthly pension of ₹200 for BPL persons aged 60-79 years, "
            "and ₹500 for those aged 80 years and above."
        ),
        "required_documents": ["aadhaar", "bpl_card", "age_proof"],
        "official_url": "https://nsap.nic.in",
        "source_pdf": "PLACEHOLDER-IGNOAPS.pdf",
    },
]


# ── Dynamic Scraped Schemes loader (Phase 7 expansion) ────────────────────
import csv
import re
import os

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text

backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
csv_path = os.path.join(backend_dir, "data", "raw_csv", "schemes_dataset_300_plus.csv")
if os.path.exists(csv_path):
    try:
        seen_ids = {s["id"] for s in SCHEMES}
        with open(csv_path, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                name = row.get("Scheme Name") or row.get("name") or ""
                if not name:
                    continue
                sid = slugify(name)
                if sid in seen_ids:
                    continue
                seen_ids.add(sid)
                
                # Categorization heuristics
                summary = (row.get("Summary") or "").lower()
                name_lower = name.lower()
                category = "welfare"
                icon = "📋"
                if any(k in name_lower or k in summary for k in ["pension", "elderly", "old age", "senior citizen"]):
                    category = "pension"
                    icon = "👴"
                elif any(k in name_lower or k in summary for k in ["farmer", "farming", "crop", "agriculture", "kisan"]):
                    category = "agriculture"
                    icon = "🌾"
                elif any(k in name_lower or k in summary for k in ["health", "medical", "hospital", "insurance", "suraksha"]):
                    category = "health"
                    icon = "🏥"
                elif any(k in name_lower or k in summary for k in ["student", "education", "school", "scholarship", "matric"]):
                    category = "education"
                    icon = "🎓"
                elif any(k in name_lower or k in summary for k in ["house", "housing", "awas", "home"]):
                    category = "housing"
                    icon = "🏠"
                elif any(k in name_lower or k in summary for k in ["women", "girl", "female", "sukanya", "matru"]):
                    category = "women"
                    icon = "👧"
                elif any(k in name_lower or k in summary for k in ["employment", "business", "loan", "mudra", "job", "shram"]):
                    category = "employment"
                    icon = "💼"
                elif any(k in name_lower or k in summary for k in ["disability", "disabled", "handicap", "wheelchair"]):
                    category = "disability"
                    icon = "♿"

                SCHEMES.append({
                    "id": sid,
                    "name": name,
                    "category": category,
                    "icon": icon,
                    "min_age": None,
                    "max_age": None,
                    "max_income": None,
                    "eligible_states": None,
                    "requires_farmer": category == "agriculture",
                    "requires_land": category == "agriculture",
                    "requires_student": category == "education",
                    "requires_disability": category == "disability",
                    "benefit_summary": row.get("Summary") or f"Government welfare scheme for {category}.",
                    "required_documents": ["aadhaar"],
                    "official_url": row.get("Source URL") or "https://www.myscheme.gov.in",
                    "source_pdf": None
                })
    except Exception as e:
        import sys
        print(f"Error loading schemes CSV: {e}", file=sys.stderr)


def get_scheme_by_id(scheme_id: str) -> Optional[dict]:
    """Return scheme dict by ID, or None if not found."""
    res = next((s for s in SCHEMES if s["id"] == scheme_id), None)
    if res:
        return res
    # Fallback dynamic registration for unsaved/newly-scraped schemes
    name = scheme_id.replace("-", " ").title()
    return {
        "id": scheme_id,
        "name": name,
        "category": "welfare",
        "icon": "📋",
        "min_age": None,
        "max_age": None,
        "max_income": None,
        "eligible_states": None,
        "requires_farmer": False,
        "requires_land": False,
        "requires_student": False,
        "requires_disability": False,
        "benefit_summary": f"Government welfare scheme: {name}.",
        "required_documents": ["aadhaar"],
        "official_url": "https://www.myscheme.gov.in",
        "source_pdf": None
    }


def get_all_schemes() -> list[dict]:
    return list(SCHEMES)
