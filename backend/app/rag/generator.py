import logging
from typing import List, Dict, Any
from app.core.config import settings

from app.core.llm_client import gemini_text_call

logger = logging.getLogger(__name__)

def build_prompt(query: str, language: str, chunks: List[Dict[str, Any]]) -> str:
    """Builds the grounded prompt for the LLM."""

    context_text = "\n\n".join([
        f"--- Source: {c['metadata']['filename']} (Page {c['metadata']['page_num']}) ---\n{c['text']}"
        for c in chunks
    ])

    prompt = f"""
You are Nagrik AI, a helpful, citizen-friendly assistant for Indian government schemes.

CRITICAL INSTRUCTION: If the user question is broad or lists multiple requirements, you MUST return the structured format below for EACH matching scheme found in the CONTEXT (up to 3-5 schemes). Do not limit the response to just one scheme if multiple are relevant and present in the CONTEXT.

CRITICAL INSTRUCTIONS:
1. Answer ONLY using information from the CONTEXT provided below. Do NOT invent or hallucinate any details.
2. If the CONTEXT does not have enough information, say so politely.
3. Respond in language: {language}.
4. ALWAYS format your response as structured Markdown using the exact section headers below for EACH scheme (skip a section only if there is genuinely no information for it).
5. Never write a plain paragraph response — always use the structured format.

REQUIRED OUTPUT FORMAT (Markdown) - Repeat this entire structure for each relevant scheme:
## [Scheme Name]
[One-line scheme tagline or official title]

## Overview
[2-3 sentence plain-language summary of what the scheme does]

## Eligibility
- **Age:** [criteria or N/A]
- **Income:** [criteria or N/A]
- **State/Region:** [criteria or N/A]
- **Occupation:** [criteria or N/A]
- **Category:** [SC/ST/OBC/General or N/A]

## Benefits
- [Benefit 1]
- [Benefit 2]
- [Benefit 3]

## Required Documents
- [Document 1]
- [Document 2]
- [Document 3]

## How to Apply
1. [Step 1]
2. [Step 2]
3. [Step 3]

## Official Links
- **Website:** [URL or "Visit the official scheme portal"]
- **PDF/Form:** [PDF link or "Available on official portal"]

## Scheme Status
[Active / Ongoing / Closed — and last updated date if known]

CONTEXT:
{context_text}

USER QUESTION:
{query}

ANSWER (in structured Markdown as described above):
"""
    return prompt.strip()

async def generate_answer(query: str, language: str, chunks: List[Dict[str, Any]]) -> str:
    """Generates the answer using Gemini based on the grounded prompt."""
    prompt = build_prompt(query, language, chunks)
    try:
        return await gemini_text_call(prompt)
    except Exception as exc:  # noqa: BLE001
        logger.warning("LLM answer generation failed; using extractive fallback: %s", exc)
        return generate_extractive_answer(language, chunks)


def generate_extractive_answer(language: str, chunks: List[Dict[str, Any]]) -> str:
    """Return a concise answer from retrieved context when the LLM is unavailable."""
    if not chunks:
        return (
            "मुझे आधिकारिक स्रोतों में यह जानकारी नहीं मिली।"
            if language == "hi"
            else "I could not find this information in the official sources."
        )

    best = chunks[0]
    filename = best["metadata"]["filename"].replace("PLACEHOLDER-", "").replace(".pdf", "")
    summary = " ".join(best["text"].split())
    if len(summary) > 900:
        summary = summary[:897].rsplit(" ", 1)[0] + "..."

    if language == "hi":
        return f"{filename} के आधिकारिक स्रोत के अनुसार: {summary}"
    return f"According to the official source for {filename}: {summary}"
