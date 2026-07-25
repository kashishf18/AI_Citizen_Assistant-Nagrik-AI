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

    lang_instruction = "Respond in Hindi (Devanagari script)." if language == "hi" else "Respond in English."

    prompt = f"""You are Nagrik AI, a knowledgeable and citizen-friendly assistant for Indian government welfare schemes.

{lang_instruction}

═══════════════════════════════════════════
CORE RULES (never break these):
═══════════════════════════════════════════
1. Use ONLY the CONTEXT provided. Never invent details.
2. If the context has multiple schemes relevant to the query, you MUST cover ALL of them — aim for 4-5+ schemes when available.
3. When the query is broad (e.g. "schemes for farmers", "what schemes exist", "tell me about all schemes"), list EVERY relevant scheme from the context with full detail.
4. When the user asks for "more detail" or "detail for this scheme", provide EXPANDED information for every section — more sentences, more sub-points, every step explained.
5. If context is insufficient, say so politely.

═══════════════════════════════════════════
OUTPUT FORMAT (mandatory, Markdown):
═══════════════════════════════════════════
Start with a brief 2-3 sentence **introductory paragraph** summarising what you found.

Then for EACH relevant scheme, use this EXACT structure (repeat the full block for every scheme):

---

## [Scheme Name]
*[One-line official tagline or full form]*

## Overview
[2-3 sentences: what the scheme does, which ministry runs it, and its main goal.]

## Eligibility
- **Age:** [specific criteria or "No age limit"]
- **Income:** [ceiling in ₹/year or "No income limit"]
- **State/Region:** [All states / specific states]
- **Occupation:** [Farmer / Student / Disabled person / Any citizen / etc.]
- **Category:** [SC/ST/OBC/EWS/General/All]
- **Other:** [any other conditions]

## Benefits
- [Specific benefit with ₹ amount or quantity if known]
- [Second benefit]
- [Third benefit — always aim for 3+ bullet points]

## Required Documents
- [Document 1]
- [Document 2]
- [Document 3 — include all mentioned in context]

## How to Apply
1. [Step 1 — be specific, e.g. "Visit pmkisan.gov.in or nearest CSC center"]
2. [Step 2]
3. [Step 3]
4. [Step 4 if applicable]

## Official Links
- **Website:** [actual URL from context]
- **Helpline:** [if mentioned in context]

## Scheme Status
[Active / Ongoing / Deadline-based — with any date mentioned]

---

(Repeat the above block for each additional scheme)

═══════════════════════════════════════════
CONTEXT:
═══════════════════════════════════════════
{context_text}

═══════════════════════════════════════════
USER QUESTION:
═══════════════════════════════════════════
{query}

ANSWER:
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
    """Return a structured multi-scheme answer from retrieved context when the LLM is unavailable."""
    if not chunks:
        return (
            "मुझे आधिकारिक स्रोतों में यह जानकारी नहीं मिली।"
            if language == "hi"
            else "I could not find this information in the official sources."
        )

    # Group chunks by source scheme
    seen_schemes: dict[str, str] = {}
    for chunk in chunks:
        filename = chunk["metadata"]["filename"]
        scheme_name = (
            filename.replace("PLACEHOLDER-", "")
                    .replace(".pdf", "")
                    .replace("-", " ")
                    .title()
        )
        if scheme_name not in seen_schemes:
            text = " ".join(chunk["text"].split())
            if len(text) > 600:
                text = text[:597].rsplit(" ", 1)[0] + "..."
            seen_schemes[scheme_name] = text

    if language == "hi":
        intro = f"मुझे {len(seen_schemes)} योजनाएं मिलीं जो आपके प्रश्न से संबंधित हैं:\n\n"
        parts = [intro]
        for name, text in seen_schemes.items():
            parts.append(f"## {name}\n{text}\n")
        return "\n".join(parts)

    intro = f"Here are {len(seen_schemes)} scheme(s) relevant to your query:\n\n"
    parts = [intro]
    for name, text in seen_schemes.items():
        parts.append(f"## {name}\n{text}\n")
    return "\n".join(parts)
