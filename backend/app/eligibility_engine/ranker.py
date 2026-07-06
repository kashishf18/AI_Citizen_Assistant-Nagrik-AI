"""
Scheme ranker — Phase 6 Eligibility Engine.

Responsibility: ORDER the already-eligible schemes deterministically and
generate a short, friendly one-line personalized reason per scheme using
the existing Gemini client from rag/generator.py.

Critical design invariant (blueprint): the LLM NEVER touches the
boolean `eligible` flag — that is set solely by rules.py. If the LLM
call fails for any reason, we fall back to benefit_summary without
raising an error. This ensures eligibility results are always auditable
and never blocked by LLM availability.

Ranking heuristic (deterministic, Phase 6):
  1. Schemes whose category matches the user's occupation come first.
  2. Within ties, sort alphabetically by name for stability.
  Phase 7/8 may replace this with a learned score once usage data exists.
"""

import logging
from typing import Optional

import google.generativeai as genai
from app.core.config import settings

logger = logging.getLogger(__name__)

# Occupation → category affinity mapping for priority ranking
_OCCUPATION_CATEGORY: dict[str, str] = {
    "farmer": "agriculture",
    "student": "education",
}


def _generate_reason(profile: dict, scheme: dict) -> Optional[str]:
    """
    Call Gemini to produce a single friendly sentence explaining why the
    person qualifies. Returns None on any failure so the caller can fall back.
    Does NOT influence the eligibility verdict.
    """
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "dummy_key":
        return None  # graceful fallback in test / no-key environments

    try:
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = (
            f"In one short, friendly sentence (no jargon, ≤ 20 words), explain why "
            f"this person qualifies for {scheme['name']}: {scheme['benefit_summary']}. "
            f"Their profile: occupation={profile.get('occupation')}, "
            f"state={profile.get('state')}, age={profile.get('age')}. "
            f"Do not invent facts not given. Do not use the word 'guaranteed'."
        )
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(temperature=0.3),
        )
        text = response.text.strip()
        # Sanity-check: reject empty or suspiciously long outputs
        if text and len(text) < 300:
            return text
    except Exception as exc:  # noqa: BLE001
        logger.warning("LLM reason generation failed for %s: %s", scheme["id"], exc)
    return None


def rank_schemes(profile: dict, eligible_schemes: list[dict]) -> list[dict]:
    """
    Sort eligible schemes by occupation-category affinity, then alphabetically.
    Attach a personalized_reason to each (LLM-generated or benefit_summary fallback).
    Returns a new list; does NOT mutate the input dicts' 'eligible' field.
    """
    occupation = profile.get("occupation", "")
    preferred_category = _OCCUPATION_CATEGORY.get(occupation, "")

    def sort_key(scheme: dict) -> tuple:
        category_match = 0 if scheme["category"] == preferred_category else 1
        return (category_match, scheme["name"])

    ranked = sorted(eligible_schemes, key=sort_key)

    for scheme in ranked:
        reason = _generate_reason(profile, scheme)
        # The fallback is benefit_summary — never block on LLM unavailability
        scheme["personalized_reason"] = reason or scheme["benefit_summary"]

    return ranked
