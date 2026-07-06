import google.generativeai as genai
from typing import List, Dict, Any
from app.core.config import settings

from app.core.llm_client import gemini_text_call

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

async def generate_answer(query: str, language: str, chunks: List[Dict[str, Any]]) -> str:
    """Generates the answer using Gemini based on the grounded prompt."""
    prompt = build_prompt(query, language, chunks)
    return await gemini_text_call(prompt)
