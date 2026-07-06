"""
db/supabase_client.py — Lazy Supabase client initialisation.

The client is NOT instantiated at import time; this means the backend will
boot cleanly in Phase 1 even if SUPABASE_URL / SUPABASE_KEY are absent from
the environment. A warning is logged instead of raising an exception.

Usage (from Phase 2 onward):
    from app.db.supabase_client import get_supabase_client
    client = get_supabase_client()
    data = client.table("schemes").select("*").execute()
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Will be populated on first call to get_supabase_client()
_client = None


def get_supabase_client():
    """
    Return the Supabase client, initialising it on first call.

    Returns None (with a warning) if the required env vars are not set —
    this prevents crashes during Phase 1 scaffolding and local dev without
    a live Supabase project.
    """
    global _client

    if _client is not None:
        return _client

    # Import here so the module can be imported even if supabase is not installed
    try:
        from supabase import create_client, Client  # noqa: F401
        from app.core.config import settings

        if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
            logger.warning(
                "SUPABASE_URL or SUPABASE_KEY is not set. "
                "Supabase client will not be initialised until both are provided. "
                "This is expected in Phase 1."
            )
            return None

        _client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
        logger.info("Supabase client initialised successfully.")
        return _client

    except ImportError:
        logger.warning(
            "supabase-py is not installed. Install it with: pip install supabase"
        )
        return None
    except Exception as exc:
        logger.error("Failed to initialise Supabase client: %s", exc)
        return None


def check_connection() -> dict:
    """
    Placeholder connection-health check.

    Phase 2+ will replace this with a real ping (e.g. a lightweight SELECT 1).
    """
    client = get_supabase_client()
    if client is None:
        return {"connected": False, "reason": "Supabase client not initialised"}
    # TODO (Phase 2): perform a real health query against Supabase
    return {"connected": True, "reason": "Client initialised — query not yet implemented"}
