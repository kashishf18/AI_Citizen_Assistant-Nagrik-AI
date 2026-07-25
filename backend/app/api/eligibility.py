"""
POST /api/eligibility/guided     — returns the next profile question
POST /api/eligibility/recommend  — runs rule engine + ranker on complete profile
POST /api/schemes/compare        — returns side-by-side scheme metadata

Server-side is fully stateless: the client sends the whole profile each time.
No session store needed (consistent with Phase 5's per-request design pattern).
"""

import logging
from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel

from app.eligibility_engine.rules import (
    get_next_question,
    get_eligible_schemes,
    PROFILE_QUESTIONS,
)
from app.eligibility_engine.ranker import rank_schemes
from app.eligibility_engine.schemes_data import get_scheme_by_id

router = APIRouter(tags=["eligibility"])
logger = logging.getLogger(__name__)

ELIGIBILITY_DISCLAIMER = (
    "Based on the information you provided. This does not guarantee eligibility — "
    "final approval is decided by the relevant scheme authority."
)


# ---------------------------------------------------------------------------
# Request / response models
# ---------------------------------------------------------------------------


class GuidedRequest(BaseModel):
    profile: dict = {}


class RecommendRequest(BaseModel):
    profile: dict


class CompareRequest(BaseModel):
    scheme_ids: list[str]


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------


@router.post("/api/eligibility/guided")
async def guided_next(request: GuidedRequest):
    """
    Given the current profile (may be empty {}), return the next unanswered
    question or signal that the profile is complete.
    """
    next_q = get_next_question(request.profile)
    total = len(PROFILE_QUESTIONS)

    if next_q is None:
        return {"complete": True, "total_questions": total}

    q_index = next(
        i for i, q in enumerate(PROFILE_QUESTIONS) if q["field"] == next_q["field"]
    )
    return {
        "complete": False,
        "question": next_q,
        "question_number": q_index + 1,
        "total_questions": total,
    }


@router.post("/api/eligibility/recommend")
async def recommend(request: RecommendRequest):
    """
    Run the deterministic rule engine on a complete profile, rank eligible
    schemes, attach LLM-generated personalized reasons, and return all results
    (eligible + ineligible with blockers) for transparency.
    """
    all_results = get_eligible_schemes(request.profile)
    eligible = [s for s in all_results if s["eligible"]]
    not_eligible = [s for s in all_results if not s["eligible"]]

    ranked_eligible = rank_schemes(request.profile, eligible)

    logger.info(
        "Recommendation: profile_keys=%s eligible=%s not_eligible=%s",
        list(request.profile.keys()),
        [s["id"] for s in ranked_eligible],
        [s["id"] for s in not_eligible],
    )

    return {
        "recommendations": ranked_eligible,
        "not_eligible": not_eligible,
        "disclaimer": ELIGIBILITY_DISCLAIMER,
    }


@router.post("/api/schemes/compare")
async def compare(request: CompareRequest):
    """
    Return full metadata for the requested scheme IDs (2–3) for side-by-side
    comparison in the frontend. Unknown IDs are silently skipped.
    """
    schemes = [get_scheme_by_id(sid) for sid in request.scheme_ids[:3]]
    schemes = [s for s in schemes if s is not None]
    return {"schemes": schemes}


@router.get("/api/schemes")
async def get_all_schemes_endpoint():
    """Return all available schemes."""
    from app.eligibility_engine.schemes_data import get_all_schemes
    return {"schemes": get_all_schemes()}
