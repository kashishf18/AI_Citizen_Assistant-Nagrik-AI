"""
POST /api/user/* — Dashboard, saved schemes, checklist (Phase 7).

All endpoints require identity resolution via get_or_create_user dependency.
Both authenticated (Google JWT) and guest (X-Guest-Id header) users are supported.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.security import get_or_create_user
from app.db.supabase_client import get_supabase_client
from app.eligibility_engine.schemes_data import get_scheme_by_id

router = APIRouter(prefix="/api/user", tags=["user"])
logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------------


class SaveSchemeRequest(BaseModel):
    scheme_id: str


class ChecklistUpdateRequest(BaseModel):
    doc_type: str
    checked: bool


# ---------------------------------------------------------------------------
# Saved Schemes
# ---------------------------------------------------------------------------


@router.post("/saved-schemes")
async def save_scheme(
    request: SaveSchemeRequest,
    user_id: str = Depends(get_or_create_user),
):
    """Save a scheme to the user's dashboard (upsert — idempotent)."""
    supabase = get_supabase_client()
    scheme = get_scheme_by_id(request.scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail=f"Unknown scheme_id: {request.scheme_id}")

    supabase.table("saved_schemes").upsert(
        {"user_id": user_id, "scheme_id": request.scheme_id, "checklist": {}},
        on_conflict="user_id,scheme_id",
    ).execute()
    return {"status": "saved", "scheme_id": request.scheme_id}


@router.delete("/saved-schemes/{scheme_id}")
async def unsave_scheme(
    scheme_id: str,
    user_id: str = Depends(get_or_create_user),
):
    """Remove a scheme from the user's saved list."""
    supabase = get_supabase_client()
    supabase.table("saved_schemes").delete().eq("user_id", user_id).eq("scheme_id", scheme_id).execute()
    return {"status": "removed", "scheme_id": scheme_id}


# ---------------------------------------------------------------------------
# Checklist
# ---------------------------------------------------------------------------


@router.patch("/saved-schemes/{scheme_id}/checklist")
async def update_checklist(
    scheme_id: str,
    request: ChecklistUpdateRequest,
    user_id: str = Depends(get_or_create_user),
):
    """
    Toggle a single document type in the per-scheme checklist.
    Merges with existing checklist state — partial updates only.
    """
    supabase = get_supabase_client()

    row = (
        supabase.table("saved_schemes")
        .select("checklist")
        .eq("user_id", user_id)
        .eq("scheme_id", scheme_id)
        .execute()
    )
    if not row.data:
        raise HTTPException(status_code=404, detail="Scheme not saved by this user")

    checklist: dict = row.data[0]["checklist"] or {}
    checklist[request.doc_type] = request.checked

    supabase.table("saved_schemes").update({"checklist": checklist}).eq("user_id", user_id).eq("scheme_id", scheme_id).execute()
    return {"checklist": checklist}


# ---------------------------------------------------------------------------
# Dashboard (aggregated view)
# ---------------------------------------------------------------------------


@router.get("/dashboard")
async def dashboard(user_id: str = Depends(get_or_create_user)):
    """
    Return everything needed to render the Dashboard page:
    - saved_schemes: full scheme metadata + per-scheme checklist state
    - chat_history:  last 10 sessions with their messages
    """
    supabase = get_supabase_client()

    # ── Saved schemes ──────────────────────────────────────────────────────
    saved_rows = (
        supabase.table("saved_schemes")
        .select("*")
        .eq("user_id", user_id)
        .order("saved_at", desc=True)
        .execute()
    )
    saved_schemes = []
    for row in saved_rows.data:
        scheme = get_scheme_by_id(row["scheme_id"])
        if scheme:
            saved_schemes.append({
                **scheme,
                "checklist": row["checklist"] or {},
                "saved_at": row["saved_at"],
            })

    # ── Chat history ───────────────────────────────────────────────────────
    sessions = (
        supabase.table("chat_sessions")
        .select("id, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .limit(10)
        .execute()
    )
    history = []
    for session in sessions.data:
        messages = (
            supabase.table("chat_messages")
            .select("*")
            .eq("session_id", session["id"])
            .order("created_at")
            .execute()
        )
        history.append({
            "session_id": session["id"],
            "created_at": session["created_at"],
            "messages": messages.data,
        })

    return {"saved_schemes": saved_schemes, "chat_history": history}


# ---------------------------------------------------------------------------
# Account Migration
# ---------------------------------------------------------------------------

class MigrateGuestRequest(BaseModel):
    guest_id: str

@router.post("/migrate-guest")
async def migrate_guest_data(
    request: MigrateGuestRequest,
    user_id: str = Depends(get_or_create_user)
):
    """Reassign guest data to the authenticated user's uuid."""
    supabase = get_supabase_client()
    
    # Find the old guest user_id
    existing = supabase.table("users").select("id").eq("guest_id", request.guest_id).execute()
    if not existing.data:
        return {"migrated": {}}
        
    old_user_id = existing.data[0]["id"]
    
    tables = ["chat_sessions", "saved_schemes", "feedback"]
    updated = {}
    for table in tables:
        # Supabase update doesn't return count easily in all SDK versions, but we execute it
        try:
            res = supabase.table(table).update({"user_id": user_id}).eq("user_id", old_user_id).execute()
            updated[table] = len(res.data) if hasattr(res, 'data') and res.data else 0
        except Exception as e:
            logger.warning(f"Failed to migrate {table}: {e}")
            
    # Clean up old guest user
    try:
        supabase.table("users").delete().eq("id", old_user_id).execute()
    except Exception:
        pass
        
    return {"migrated": updated}

