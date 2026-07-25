"""
Deterministic hard-filter rule engine — Phase 6 Eligibility Engine.

Design principle (from blueprint): eligibility decisions MUST be rule-based and
auditable. The LLM (ranker.py) may only word the explanatory reason — it never
touches the boolean eligibility verdict produced here.

Profile fields and their sources:
  - state:           free-text state name (e.g. "Bihar", "Maharashtra")
  - age:             integer years
  - occupation:      one of PROFILE_QUESTIONS options
  - annual_income:   integer rupees (None if not collected / not applicable)
  - gender:          "male" | "female" | "other"
  - is_farmer:       bool
  - owns_land:       bool
  - is_student:      bool
  - has_disability:  bool
"""

from typing import Optional
from .schemes_data import SCHEMES

# ---------------------------------------------------------------------------
# Guided profiling — ordered list of questions driving the "1 of N" UI flow.
# Prompt keys map to i18n strings in en.json / hi.json.
# ---------------------------------------------------------------------------

PROFILE_QUESTIONS: list[dict] = [
    {
        "field": "state",
        "type": "text",
        "prompt_key": "q_state",
    },
    {
        "field": "age",
        "type": "number",
        "prompt_key": "q_age",
    },
    {
        "field": "occupation",
        "type": "choice",
        "prompt_key": "q_occupation",
        "options": ["farmer", "student", "business_owner", "salaried", "unemployed", "other"],
    },
    {
        "field": "annual_income",
        "type": "number",
        "prompt_key": "q_income",
    },
    {
        "field": "gender",
        "type": "choice",
        "prompt_key": "q_gender",
        "options": ["male", "female", "other"],
    },
    {
        "field": "is_farmer",
        "type": "boolean",
        "prompt_key": "q_is_farmer",
    },
    {
        "field": "owns_land",
        "type": "boolean",
        "prompt_key": "q_owns_land",
    },
    {
        "field": "is_student",
        "type": "boolean",
        "prompt_key": "q_is_student",
    },
    {
        "field": "has_disability",
        "type": "boolean",
        "prompt_key": "q_has_disability",
    },
]


def get_next_question(profile: dict) -> Optional[dict]:
    """
    Return the next unanswered profile question, or None if the profile is
    complete. A field is considered answered if it exists and is not None.
    """
    for q in PROFILE_QUESTIONS:
        if profile.get(q["field"]) is None:
            return q
    return None


def check_eligibility(profile: dict, scheme: dict) -> tuple[bool, list[str]]:
    """
    Hard-filter rule check. Returns (is_eligible, reasons).

    When eligible: reasons contains a single "Meets all stated criteria" string.
    When ineligible: reasons lists all blocking criteria found (not just the first).
    This gives the UI material to explain WHY a scheme was excluded, per the
    blueprint's transparency requirement.
    """
    blockers: list[str] = []

    age = profile.get("age")
    if age is not None:
        if scheme["min_age"] is not None and int(age) < scheme["min_age"]:
            blockers.append(f"Minimum age {scheme['min_age']} required (your age: {age})")
        if scheme["max_age"] is not None and int(age) > scheme["max_age"]:
            blockers.append(f"Maximum age {scheme['max_age']} (your age: {age})")

    income = profile.get("annual_income")
    if income is not None and scheme["max_income"] is not None:
        if int(income) > scheme["max_income"]:
            blockers.append(
                f"Annual income ₹{int(income):,} exceeds ₹{scheme['max_income']:,} limit"
            )

    if scheme["requires_farmer"] and not profile.get("is_farmer"):
        blockers.append("Scheme is only for farmers")

    if scheme["requires_land"] and not profile.get("owns_land"):
        blockers.append("Must own agricultural land")

    if scheme["requires_student"] and not profile.get("is_student"):
        blockers.append("Scheme is only for students")

    if scheme.get("requires_disability") and not profile.get("has_disability"):
        blockers.append("Scheme is only for persons with disabilities")

    if scheme["eligible_states"] is not None:
        state = (profile.get("state") or "").strip().lower()
        allowed = [s.lower() for s in scheme["eligible_states"]]
        if state not in allowed:
            blockers.append(f"Not available in {profile.get('state', 'your state')}")

    is_eligible = len(blockers) == 0
    reasons = blockers if blockers else ["Meets all stated criteria based on your profile"]
    return is_eligible, reasons


def get_eligible_schemes(profile: dict) -> list[dict]:
    """
    Run check_eligibility() for every scheme and return all results,
    tagged with eligible=True/False and reasons list.
    Ineligible schemes are included (not silently dropped) for transparency.
    """
    results: list[dict] = []
    for scheme in SCHEMES:
        is_eligible, reasons = check_eligibility(profile, scheme)
        results.append({**scheme, "eligible": is_eligible, "reasons": reasons})
    return results
