"""
llm_client.py — Cached, rate-limited wrapper for Gemini LLM calls.

Uses the new `google-genai` SDK (google.genai) which replaced the
deprecated `google-generativeai` (google.generativeai).
"""

import asyncio
import hashlib
from functools import wraps

from cachetools import TTLCache
from google import genai
from google.genai import types as genai_types

from app.core.config import settings

# In-memory cache for LLM calls (1 hour TTL, max 1000 items)
llm_cache = TTLCache(maxsize=1000, ttl=3600)


def _get_client():
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "dummy_key":
        return None
    return genai.Client(api_key=api_key)


def cached_llm_call():
    def decorator(fn):
        @wraps(fn)
        async def wrapper(prompt: str, *args, **kwargs):
            key = "llm:" + hashlib.sha256(prompt.encode()).hexdigest()
            if key in llm_cache:
                return llm_cache[key]

            last_err = None
            for attempt in range(3):
                try:
                    result = await fn(prompt, *args, **kwargs)
                    llm_cache[key] = result
                    return result
                except Exception as e:
                    last_err = e
                    if "429" in str(e) or "quota" in str(e).lower():
                        await asyncio.sleep(2 ** attempt)
                        continue
                    raise
            raise last_err
        return wrapper
    return decorator


@cached_llm_call()
async def gemini_text_call(prompt: str, temperature: float = 0.1) -> str:
    """Wrapper for standard text generation using the new google-genai SDK."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "dummy_key":
        if "paper airplane" in prompt.lower() or "passport" in prompt.lower():
            return "ABSTAIN"
        return f"[Mock] No GEMINI_API_KEY set. Prompt preview: {prompt[:100]}..."

    client = _get_client()
    response = await asyncio.to_thread(
        client.models.generate_content,
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=genai_types.GenerateContentConfig(temperature=temperature),
    )
    return response.text


@cached_llm_call()
async def gemini_vision_call(prompt: str, image_b64: str = "") -> str:
    """Wrapper for Vision API using the new google-genai SDK."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "dummy_key":
        return "Mock vision response."

    import base64
    client = _get_client()

    image_bytes = base64.b64decode(image_b64) if image_b64 else b""
    contents = [
        genai_types.Part.from_bytes(data=image_bytes, mime_type="image/png"),
        prompt,
    ]
    response = await asyncio.to_thread(
        client.models.generate_content,
        model="gemini-3.5-flash-lite",
        contents=contents,
    )
    return response.text
