import time
import hashlib
import json
from functools import wraps
from cachetools import TTLCache
import asyncio

# In-memory cache for LLM calls (1 hour TTL, max 1000 items)
llm_cache = TTLCache(maxsize=1000, ttl=3600)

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

import google.generativeai as genai
from app.core.config import settings

def get_generative_model(model_name='gemini-1.5-flash'):
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set.")
    genai.configure(api_key=api_key)
    return genai.GenerativeModel(model_name)

@cached_llm_call()
async def gemini_vision_call(prompt: str, image_b64: str) -> str:
    """Wrapper for Vision API."""
    if settings.GEMINI_API_KEY == "dummy_key":
        return "Mock vision response."
    
    model = get_generative_model('gemini-1.5-flash')
    response = model.generate_content([
        {"mime_type": "image/png", "data": image_b64},
        prompt
    ])
    return response.text

@cached_llm_call()
async def gemini_text_call(prompt: str, temperature: float = 0.1) -> str:
    """Wrapper for standard text generation."""
    if settings.GEMINI_API_KEY == "dummy_key":
        return f"Mock answer for prompt hash: {hashlib.sha256(prompt.encode()).hexdigest()[:8]}"

    model = get_generative_model()
    response = model.generate_content(
        prompt,
        generation_config=genai.types.GenerationConfig(temperature=temperature)
    )
    return response.text
