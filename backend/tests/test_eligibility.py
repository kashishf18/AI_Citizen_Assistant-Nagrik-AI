"""
Phase 6: Eligibility engine tests — 5 blueprint personas + unit tests.

All tests are deterministic (rules engine only, no LLM calls needed).
The ranker's LLM step falls back to benefit_summary when GEMINI_API_KEY
is absent or set to dummy_key, so persona tests work without a real key.
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.eligibility_engine.rules import check_eligibility, get_eligible_schemes, get_next_question
from app.eligibility_engine.schemes_data import get_scheme_by_id

client = TestClient(app)


# ---------------------------------------------------------------------------
# Unit: rule engine
# ---------------------------------------------------------------------------


def test_check_eligibility_pm_kisan_farmer_with_land():
    scheme = get_scheme_by_id("pm-kisan")
    profile = {"age": 52, "is_farmer": True, "owns_land": True, "annual_income": None}
    eligible, reasons = check_eligibility(profile, scheme)
    assert eligible is True
    assert any("Meets" in r for r in reasons)


def test_check_eligibility_pm_kisan_no_land():
    scheme = get_scheme_by_id("pm-kisan")
    profile = {"age": 52, "is_farmer": True, "owns_land": False, "annual_income": None}
    eligible, reasons = check_eligibility(profile, scheme)
    assert eligible is False
    assert any("land" in r.lower() for r in reasons)


def test_check_eligibility_post_matric_over_income():
    scheme = get_scheme_by_id("post-matric-scholarship")
    profile = {"age": 21, "is_student": True, "annual_income": 300000}
    eligible, reasons = check_eligibility(profile, scheme)
    assert eligible is False
    assert any("income" in r.lower() for r in reasons)


def test_check_eligibility_ayushman_under_income():
    scheme = get_scheme_by_id("ayushman-bharat")
    profile = {"age": 40, "annual_income": 150000, "is_farmer": False, "owns_land": False, "is_student": False}
    eligible, reasons = check_eligibility(profile, scheme)
    assert eligible is True


def test_get_next_question_empty_profile():
    q = get_next_question({})
    assert q is not None
    assert q["field"] == "state"


def test_get_next_question_complete_profile():
    full = {
        "state": "Bihar", "age": 30, "occupation": "farmer",
        "annual_income": 80000, "gender": "male",
        "is_farmer": True, "owns_land": True, "is_student": False, "has_disability": False,
    }
    q = get_next_question(full)
    assert q is None


# ---------------------------------------------------------------------------
# 5 blueprint personas — via /api/eligibility/recommend
# ---------------------------------------------------------------------------


def _recommend(profile: dict) -> dict:
    resp = client.post("/api/eligibility/recommend", json={"profile": profile})
    assert resp.status_code == 200
    return resp.json()


@pytest.fixture
def ramesh():
    """52, farmer, Bihar, owns land, no income limit for PM-KISAN."""
    return {
        "state": "Bihar", "age": 52, "occupation": "farmer",
        "annual_income": None, "gender": "male",
        "is_farmer": True, "owns_land": True, "is_student": False, "has_disability": False,
    }


@pytest.fixture
def priya():
    """21, student, income ₹2L, no land, no farmer."""
    return {
        "state": "Maharashtra", "age": 21, "occupation": "student",
        "annual_income": 200000, "gender": "female",
        "is_farmer": False, "owns_land": False, "is_student": True, "has_disability": False,
    }


@pytest.fixture
def low_income_family():
    """40, income ₹1.5L, no farmer/land/student."""
    return {
        "state": "UP", "age": 40, "occupation": "unemployed",
        "annual_income": 150000, "gender": "male",
        "is_farmer": False, "owns_land": False, "is_student": False, "has_disability": False,
    }


@pytest.fixture
def high_income_professional():
    """35, income ₹12L — should NOT be eligible for any scheme."""
    return {
        "state": "Delhi", "age": 35, "occupation": "salaried",
        "annual_income": 1200000, "gender": "male",
        "is_farmer": False, "owns_land": False, "is_student": False, "has_disability": False,
    }


@pytest.fixture
def young_farmer_student():
    """19, is BOTH student AND farmer AND owns land, low income."""
    return {
        "state": "Punjab", "age": 19, "occupation": "farmer",
        "annual_income": 80000, "gender": "male",
        "is_farmer": True, "owns_land": True, "is_student": True, "has_disability": False,
    }


def test_persona_ramesh(ramesh):
    """PM-KISAN eligible; Post-Matric NOT eligible (not a student)."""
    data = _recommend(ramesh)
    eligible_ids = {s["id"] for s in data["recommendations"]}
    not_eligible_ids = {s["id"] for s in data["not_eligible"]}

    assert "pm-kisan" in eligible_ids, "Ramesh should be eligible for PM-KISAN"
    assert "post-matric-scholarship" in not_eligible_ids, "Ramesh is not a student"

    # Verify the blocker reason mentions student
    pm_not_eligible = next(
        (s for s in data["not_eligible"] if s["id"] == "post-matric-scholarship"), None
    )
    assert pm_not_eligible is not None
    assert any("student" in r.lower() for r in pm_not_eligible["reasons"])


def test_persona_priya(priya):
    """Post-Matric Scholarship eligible; PM-KISAN NOT (not farmer, no land)."""
    data = _recommend(priya)
    eligible_ids = {s["id"] for s in data["recommendations"]}
    not_eligible_ids = {s["id"] for s in data["not_eligible"]}

    assert "post-matric-scholarship" in eligible_ids, "Priya should qualify for Post-Matric"
    assert "pm-kisan" in not_eligible_ids, "Priya is not a farmer"

    pm_blocker = next(s for s in data["not_eligible"] if s["id"] == "pm-kisan")
    assert any("farmer" in r.lower() or "land" in r.lower() for r in pm_blocker["reasons"])


def test_persona_low_income_family(low_income_family):
    """Ayushman Bharat eligible only (income ₹1.5L < ₹2.5L cap)."""
    data = _recommend(low_income_family)
    eligible_ids = {s["id"] for s in data["recommendations"]}

    assert "ayushman-bharat" in eligible_ids
    assert "pm-kisan" not in eligible_ids      # not a farmer
    assert "post-matric-scholarship" not in eligible_ids  # not a student


def test_persona_high_income_professional(high_income_professional):
    """Income ₹12L — NOT eligible for income-capped schemes."""
    data = _recommend(high_income_professional)
    eligible_ids = {s["id"] for s in data["recommendations"]}

    assert "ayushman-bharat" not in eligible_ids
    assert "post-matric-scholarship" not in eligible_ids
    assert "pre-matric-scholarship" not in eligible_ids
    # Verify income is mentioned as blocker for income-capped schemes
    for scheme in data["not_eligible"]:
        if scheme["id"] in ("ayushman-bharat", "post-matric-scholarship"):
            assert any("income" in r.lower() for r in scheme["reasons"])


def test_persona_young_farmer_student(young_farmer_student):
    """19, student + farmer + owns land + low income → eligible for multiple schemes."""
    data = _recommend(young_farmer_student)
    eligible_ids = {s["id"] for s in data["recommendations"]}

    # Should be eligible for PM-KISAN (farmer + land) AND Post-Matric (student + age + income)
    assert "pm-kisan" in eligible_ids, "Young farmer-student should qualify for PM-KISAN"
    assert "post-matric-scholarship" in eligible_ids, "Young farmer-student should qualify for Post-Matric"
    # Ayushman: income ₹80K < ₹2.5L cap, no other blockers → also eligible
    assert "ayushman-bharat" in eligible_ids, "Young farmer-student should qualify for Ayushman Bharat"

    assert len(eligible_ids) >= 2, "Overlapping eligibility must produce multiple results"


# ---------------------------------------------------------------------------
# Guided flow endpoint
# ---------------------------------------------------------------------------


def test_guided_empty_profile_returns_first_question():
    resp = client.post("/api/eligibility/guided", json={"profile": {}})
    assert resp.status_code == 200
    data = resp.json()
    assert data["complete"] is False
    assert data["question"]["field"] == "state"
    assert data["question_number"] == 1
    assert data["total_questions"] == 9


def test_guided_complete_profile_returns_done():
    full_profile = {
        "state": "Bihar", "age": 30, "occupation": "farmer",
        "annual_income": 80000, "gender": "male",
        "is_farmer": True, "owns_land": True, "is_student": False, "has_disability": False,
    }
    resp = client.post("/api/eligibility/guided", json={"profile": full_profile})
    assert resp.status_code == 200
    data = resp.json()
    assert data["complete"] is True


# ---------------------------------------------------------------------------
# Compare endpoint
# ---------------------------------------------------------------------------


def test_compare_two_schemes():
    resp = client.post(
        "/api/schemes/compare",
        json={"scheme_ids": ["pm-kisan", "ayushman-bharat"]},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["schemes"]) == 2
    ids = {s["id"] for s in data["schemes"]}
    assert ids == {"pm-kisan", "ayushman-bharat"}


def test_compare_ignores_unknown_ids():
    resp = client.post(
        "/api/schemes/compare",
        json={"scheme_ids": ["pm-kisan", "nonexistent-scheme"]},
    )
    assert resp.status_code == 200
    assert len(resp.json()["schemes"]) == 1


def test_recommend_includes_disclaimer():
    resp = client.post(
        "/api/eligibility/recommend",
        json={"profile": {"state": "Bihar", "age": 30, "is_farmer": True, "owns_land": True}},
    )
    assert resp.status_code == 200
    assert "disclaimer" in resp.json()
    assert "does not guarantee" in resp.json()["disclaimer"].lower()
