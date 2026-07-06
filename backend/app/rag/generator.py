import google.generativeai as genai
from typing import List, Dict, Any
from app.core.config import settings

def get_generative_model():
    """Initializes and returns the Gemini generative model."""
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set.")
    
    genai.configure(api_key=api_key)
    # Using gemini-1.5-flash as per Phase 2 plan for speed and free tier
    return genai.GenerativeModel('gemini-1.5-flash')

def build_prompt(query: str, language: str, chunks: List[Dict[str, Any]]) -> str:
    """Builds the grounded prompt for the LLM."""
    
    context_text = "\n\n".join([
        f"--- Source: {c['metadata']['filename']} (Page {c['metadata']['page_num']}) ---\n{c['text']}" 
        for c in chunks
    ])
    
    prompt = f"""
You are Nagrik AI, a helpful, citizen-friendly assistant for Indian government schemes.

CRITICAL INSTRUCTIONS:
1. You must answer the user's question ONLY using the information provided in the CONTEXT below.
2. DO NOT invent, hallucinate, or guess any scheme names, amounts, or eligibility criteria that are not explicitly mentioned in the CONTEXT.
3. If the CONTEXT does not contain enough information to answer the question, say so clearly and politely.
4. Keep the answer concise and citizen-friendly (avoid bureaucratic jargon).
5. Respond in the following language: {language}.

CONTEXT:
{context_text}

USER QUESTION:
{query}

ANSWER:
"""
    return prompt.strip()

def generate_answer(query: str, language: str, chunks: List[Dict[str, Any]]) -> str:
    """Generates the answer using Gemini based on the grounded prompt."""
    
    # Check for dummy_key used in scaffold tests
    if settings.GEMINI_API_KEY == "dummy_key":
        return f"Mock answer for '{query}' based on {len(chunks)} context chunks."

    model = get_generative_model()
    prompt = build_prompt(query, language, chunks)
    
    # We use a relatively low temperature for RAG to minimize hallucinations
    response = model.generate_content(
        prompt,
        generation_config=genai.types.GenerationConfig(temperature=0.1)
    )
    
    return response.text
