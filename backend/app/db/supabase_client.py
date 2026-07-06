"""
db/supabase_client.py — Supabase client (Phase 7: fleshed out from Phase 1 stub).

Backend uses the SERVICE ROLE KEY (bypasses RLS, full DB access).
The ANON KEY is only for the frontend — never import it here.

Security invariant: SUPABASE_SERVICE_ROLE_KEY must never be exposed
in any API response, log line, or frontend bundle.
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_client = None


def get_supabase_client():
    """
    Return the Supabase admin client (service role key), initialising lazily.

    Returns None with a warning if credentials are absent — this allows the
    app to boot in dev/test without a live Supabase project, and ensures all
    callers handle the None case gracefully (fail-soft pattern).
    """
    global _client

    if _client is not None:
        return _client

    try:
        from supabase import create_client
        from app.core.config import settings

        url = settings.SUPABASE_URL
        # Prefer the explicit service-role key; fall back to legacy SUPABASE_KEY
        key = settings.SUPABASE_SERVICE_ROLE_KEY or settings.SUPABASE_KEY

        if not url or not key:
            logger.warning(
                "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not set — "
                "Supabase client will not be initialised. "
                "Auth and persistence features will be unavailable until "
                "real credentials are provided in .env."
            )
            return None

        _client = create_client(url, key)
        logger.info("Supabase admin client initialised (service role).")
        return _client

    except ImportError:
        logger.warning("supabase-py not installed. Run: pip install supabase")
        return None
    except Exception as exc:  # noqa: BLE001
        logger.error("Failed to initialise Supabase client: %s", exc)
        return None


def reset_client() -> None:
    """Force re-initialisation (used in tests that swap credentials)."""
    global _client
    _client = None


def check_connection() -> dict:
    """Lightweight liveness probe for the Supabase connection."""
    client = get_supabase_client()
    if client is None:
        return {"connected": False, "reason": "Supabase client not initialised — check credentials"}
    try:
        # Cheap query: fetch 0 rows from users table to confirm connectivity
        client.table("users").select("id").limit(0).execute()
        return {"connected": True}
    except Exception as exc:  # noqa: BLE001
        return {"connected": False, "reason": str(exc)}
