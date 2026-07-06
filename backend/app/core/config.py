"""
core/config.py — Centralised environment / settings management.

Uses pydantic-settings so every value can be overridden via environment
variables or a .env file. Never hardcode secrets — add them to .env.example
and load them here.
"""

import logging
from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """
    All configurable values for the application.

    Precedence (highest → lowest):
      1. Real environment variables (e.g., from docker-compose or CI secrets)
      2. Values in .env file (loaded automatically by pydantic-settings)
      3. Defaults defined here
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        # Don't raise if extra keys appear in .env — future phases will add more
        extra="ignore",
    )

    # General -------------------------------------------------------------------
    ENVIRONMENT: str = "development"

    # Supabase ------------------------------------------------------------------
    # Required in production; optional in Phase 1 (app boots without them)
    SUPABASE_URL: Optional[str] = None
    SUPABASE_ANON_KEY: Optional[str] = None   # safe for frontend (public)
    # ⚠️  SERVICE ROLE KEY — backend only, bypasses RLS. NEVER expose to frontend.
    SUPABASE_SERVICE_ROLE_KEY: str | None = None
    
    # Phase 9: LLM OCR Fallback
    ENABLE_LLM_OCR: bool = False
    # Legacy alias kept for backward compatibility (Phase 1 used SUPABASE_KEY)
    SUPABASE_KEY: Optional[str] = None

    # Google Gemini (used from Phase 2 onward for LLM calls) -------------------
    GEMINI_API_KEY: Optional[str] = None

    # CORS — comma-separated list of additional allowed origins for production --
    # e.g. "https://nagrik.vercel.app,https://www.nagrik.ai"
    ALLOWED_ORIGINS: Optional[str] = None

    # RAG Settings --------------------------------------------------------------
    CHROMA_PERSIST_DIR: str = "data/chroma_db"
    
    # Reranker thresholds tuned on a normalized 0-1 sigmoid scale.
    # A raw logit of ~ -2.0 is ~ 0.12. A raw logit of 0 is 0.5. A logit of 2 is ~0.88.
    RERANKER_ABSTAIN_THRESHOLD: float = 0.12
    RERANKER_HIGH_THRESHOLD: float = 0.85
    RERANKER_MEDIUM_THRESHOLD: float = 0.50

    # Admin Panel (Phase 8) -----------------------------------------------------
    ADMIN_SECRET: Optional[str] = None



@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """
    Return a cached Settings singleton.

    Caching avoids re-reading .env on every request. Call
    `get_settings.cache_clear()` in tests to reset between test cases.
    """
    _settings = Settings()
    logger.info(
        "Settings loaded | environment=%s | supabase_configured=%s | gemini_configured=%s",
        _settings.ENVIRONMENT,
        bool(_settings.SUPABASE_URL),
        bool(_settings.GEMINI_API_KEY),
    )
    return _settings


# Module-level alias so callers can do `from app.core.config import settings`
settings: Settings = get_settings()
