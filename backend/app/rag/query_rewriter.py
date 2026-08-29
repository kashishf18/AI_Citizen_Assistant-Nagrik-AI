from app.core.llm_client import gemini_text_call
import logging

logger = logging.getLogger(__name__)

async def rewrite_query(query: str, history: list = None) -> str:
    """
    Rewrite the query using Gemini LLM to:
    1. Translate any Hindi/Hinglish search terms to English (for optimal retrieval).
    2. Expand with relevant synonyms and alternative search keywords.
    3. Fallback to basic rule-based keyword expansion if the LLM call fails.
    """
    prompt = f"""You are a query translation and expansion system for Indian government schemes.
Given a user query (which could be in English, Hindi, or mixed Hinglish), output a space-separated list of search terms in English.
Translate Hindi terms to their common English government scheme counterparts (e.g. "वरिष्ठ नागरिक" -> "senior citizen old age elderly pension", "किसान" -> "farmer agriculture kisan", "महिला" -> "women female girl", "छात्र" -> "student education scholarship").
Include the original query terms too.
Only output the final expanded search terms in English, nothing else. Do not output explanatory text or greetings.

Query: {query}
Search terms:"""

    try:
        rewritten = await gemini_text_call(prompt, temperature=0.0)
        rewritten_clean = rewritten.strip().replace("\n", " ")
        if rewritten_clean:
            logger.info(f"RAG Query Rewriter: '{query}' -> '{rewritten_clean}'")
            return rewritten_clean
    except Exception as e:
        logger.warning(f"RAG Query Rewriter LLM call failed, using fallback expansion: {e}")

    # Fallback rule-based expansion
    query_lower = query.lower()
    category_keywords = {
        "agriculture": ["farmer", "farming", "crop", "agriculture", "land", "kisan", "खेती", "किसान", "fasal", "फसल"],
        "education": ["student", "study", "education", "school", "college", "scholarship", "पढ़ाई", "छात्र", "matric"],
        "health": ["health", "hospital", "medical", "treatment", "ill", "disease", "अस्पताल", "बीमारी", "delivery", "pregnant", "janani"],
        "housing": ["house", "housing", "home", "building", "gramin", "awas", "घर", "आवास", "awas"],
        "women": ["girl", "daughter", "women", "female", "sukanya", "बेटी", "महिला", "samriddhi", "sukanya"],
        "employment": ["business", "loan", "mudra", "entrepreneur", "startup", "ऋण", "लोन", "व्यापार", "self-employed"],
        "disability": ["disability", "disabled", "handicap", "wheelchair", "udid", "विकलांग", "दिव्यांग", "nhfdc"],
        "pension": ["pension", "retire", "retired", "old age", "senior", "pensioner", "पेंशन", "बुजुर्ग", "वृद्धावस्था", "वरिष्ठ", "नागरिक"],
    }
    
    matched_categories = []
    for cat, keywords in category_keywords.items():
        if any(kw in query_lower for kw in keywords):
            matched_categories.append(cat)
            
    expanded_query = query
    for cat in matched_categories:
        expanded_query += " " + " ".join(category_keywords[cat])
        
    return expanded_query
