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

    if language == "hi":
        lang_instruction = "CRITICAL: You MUST write your entire response in Hindi (Devanagari script). Do not output English sentences. Translate all English descriptions, scheme details, eligibility criteria, titles, and benefits completely into natural, well-written Hindi sentences."
        h_overview = "विवरण (Overview)"
        h_eligibility = "पात्रता (Eligibility)"
        h_benefits = "लाभ (Benefits)"
        h_docs = "आवश्यक दस्तावेज (Required Documents)"
        h_apply = "आवेदन कैसे करें (How to Apply)"
        h_links = "आधिकारिक लिंक (Official Links)"
        h_status = "योजना की स्थिति (Scheme Status)"
    else:
        lang_instruction = "Respond in English."
        h_overview = "Overview"
        h_eligibility = "Eligibility"
        h_benefits = "Benefits"
        h_docs = "Required Documents"
        h_apply = "How to Apply"
        h_links = "Official Links"
        h_status = "Scheme Status"

    prompt = f"""You are Nagrik AI, an expert, highly detailed, and citizen-friendly assistant for Indian government welfare schemes.

{lang_instruction}

═══════════════════════════════════════════
CORE RULES (never break these):
═══════════════════════════════════════════
1. STRICT RELEVANCE: Use ONLY the provided CONTEXT. Crucially, ONLY discuss schemes from the context that are ACTUALLY RELEVANT to the user's specific query (e.g. their age, occupation, gender, or needs). IGNORE context chunks that do not fit the user's profile.
2. DO NOT hallucinate schemes or details. If no relevant schemes are found in the context for the user's query, politely say so.
3. RELEVANCY & QUANTITY: Identify and detail ALL schemes from the context that are ACTUALLY RELEVANT to the user's query. Do not force a fixed number; output 2, 3, 5, or more schemes depending entirely on how many are truly relevant and match the user's criteria. For EACH relevant scheme, provide DEEP, COMPREHENSIVE details. Do not skimp on information.
4. FORMATTING: Use rich Markdown formatting. Start with a well-written introductory paragraph. Then, use headings, subheadings, and bullet points to break down the information for each scheme clearly.

═══════════════════════════════════════════
OUTPUT FORMAT (mandatory, Markdown):
═══════════════════════════════════════════
Start with an engaging 2-3 sentence introductory paragraph summarising the relevant schemes found for the user's specific situation. (Write this in the requested language).

Then, for EACH TRULY RELEVANT scheme in the context, use this EXACT structured format (translate all headings to the requested language):

---

## [Scheme Name]
*[One-line official tagline or full form]*

## {h_overview}
[Write a detailed paragraph (3-4 sentences) explaining what the scheme is, which ministry runs it, its main objective, and why it is beneficial.]

## {h_eligibility}
[Use bullet points to detail all criteria clearly:]
- **Age:** [specific criteria or "No age limit"]
- **Income:** [ceiling in ₹/year or "No income limit"]
- **State/Region:** [All states / specific states]
- **Occupation/Category:** [Farmer / Student / SC/ST / Women / etc.]
- **Other Conditions:** [Explain any other nuances in detail]

## {h_benefits}
[Provide a comprehensive list of benefits using bullet points. Include exact ₹ amounts, percentages, or specific assistance provided. Aim for 3-5 detailed points.]
- [Benefit 1]
- [Benefit 2]
- [Benefit 3]

## {h_docs}
[List all required documents in bullet points]

## {h_apply}
[Provide step-by-step instructions on how to apply. Use numbered lists. Be as specific as the context allows (e.g. portal names, CSCs, physical offices).]
1. [Step 1]
2. [Step 2]

## {h_links} & {h_status}
- **Website/Portal:** [actual URL from context]
- **Status/Deadline:** [Active / Deadline-based — with any date mentioned]

---

(Repeat the above block for each RELEVANT scheme)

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
        intro = f"मुझे {len(seen_schemes)} योजनाएं मिलीं जो आपके प्रश्न से संबंधित हैं। (नोट: अनुवाद सेवा अनुपलब्ध होने के कारण विवरण अंग्रेजी में हैं):\n\n"
        parts = [intro]
        for name, text in seen_schemes.items():
            parts.append(f"## {name}\n{text}\n")
        return "\n".join(parts)

    intro = f"Here are {len(seen_schemes)} scheme(s) relevant to your query:\n\n"
    parts = [intro]
    for name, text in seen_schemes.items():
        parts.append(f"## {name}\n{text}\n")
    return "\n".join(parts)
