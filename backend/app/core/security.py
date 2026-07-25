"""
core/security.py — Supabase JWT verification and user resolution (Phase 7).

Handles two identity paths:
  1. Authenticated (Google via Supabase OAuth):
       Authorization: Bearer <supabase_jwt>
  2. Guest (client-generated UUID, stored in localStorage):
       X-Guest-Id: <uuid>

Both paths create a `users` row on first sight (upsert-style) and return
the internal `users.id` UUID used consistently across all tables.

Fail-soft: if Supabase is unreachable, raises HTTP 503 (not 500) so the
caller can distinguish infra failures from logic errors. Chat endpoints
catch this and continue without persistence rather than failing the request.
"""

import logging

from fastapi import Depends, Header, HTTPException

from app.db.supabase_client import get_supabase_client

logger = logging.getLogger(__name__)


async def get_or_create_user(
    authorization: str | None = Header(default=None),
    x_guest_id: str | None = Header(default=None, alias="X-Guest-Id"),
) -> str:
    """
    FastAPI dependency: resolve the current request to a users.id UUID.
    Raises HTTP 401 if neither header is provided.
    Raises HTTP 503 if Supabase is not configured.
    """
    supabase = get_supabase_client()
    if supabase is None:
        raise HTTPException(
            status_code=503,
            detail=(
                "Persistence unavailable — Supabase not configured. "
                "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env."
            ),
        )

    # ── Path 1: Google-authenticated user ────────────────────────────────────
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
        try:
            auth_response = supabase.auth.get_user(token)
            auth_user = auth_response.user
        except Exception as exc:
            logger.warning("JWT verification failed: %s", exc)
            raise HTTPException(status_code=401, detail="Invalid or expired session token")

        supabase_auth_id = str(auth_user.id)

        try:
            existing = (
                supabase.table("users")
                .select("id")
                .eq("supabase_auth_id", supabase_auth_id)
                .execute()
            )
            if existing.data:
                return existing.data[0]["id"]

            # First Google sign-in → create users row
            new_user = (
                supabase.table("users")
                .insert({
                    "auth_provider": "google",
                    "supabase_auth_id": supabase_auth_id,
                    "name": auth_user.user_metadata.get("full_name"),
                })
                .execute()
            )
            logger.info("Created new Google user: %s", new_user.data[0]["id"])
            return new_user.data[0]["id"]
        except Exception as exc:
            logger.error(
                "DB lookup/insert for authenticated user failed — "
                "run migration_add_missing_columns.sql in Supabase: %s", exc
            )
            raise HTTPException(
                status_code=503,
                detail=(
                    "Database schema is out of date. "
                    "Please run backend/scripts/migration_add_missing_columns.sql "
                    "in your Supabase SQL Editor."
                ),
            )

    # ── Path 2: Guest user ────────────────────────────────────────────────────
    if x_guest_id:
        # Basic UUID format check to avoid SQL injection via the header
        import re
        if not re.fullmatch(r"[0-9a-f-]{36}", x_guest_id.lower()):
            raise HTTPException(status_code=400, detail="Invalid guest ID format")

        existing = (
            supabase.table("users")
            .select("id")
            .eq("guest_id", x_guest_id)
            .execute()
        )
        if existing.data:
            return existing.data[0]["id"]

        # First visit from this device → create guest users row
        new_user = (
            supabase.table("users")
            .insert({"auth_provider": "guest", "guest_id": x_guest_id})
            .execute()
        )
        logger.info("Created new guest user: %s", new_user.data[0]["id"])
        return new_user.data[0]["id"]

    raise HTTPException(
        status_code=401,
        detail="Authentication required. Provide Authorization header or X-Guest-Id header.",
    )


async def try_get_user(
    authorization: str | None = Header(default=None),
    x_guest_id: str | None = Header(default=None, alias="X-Guest-Id"),
) -> str | None:
    """
    Soft variant: returns None instead of raising if auth is missing or
    Supabase is unavailable. Used for optional persistence in chat.py.
    """
    try:
        return await get_or_create_user(authorization, x_guest_id)
    except HTTPException:
        return None
    except Exception as exc:  # noqa: BLE001
        logger.warning("try_get_user failed silently: %s", exc)
        return None


from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
security_scheme = HTTPBearer(auto_error=False)

def require_admin(role: str = "viewer"):
    async def _require_admin(
        creds: HTTPAuthorizationCredentials | None = Depends(security_scheme),
        x_admin_secret: str | None = Header(default=None, alias="X-Admin-Secret")
    ):
        """Admin panel gate supporting JWT RBAC or legacy ADMIN_SECRET."""
        from app.core.config import settings
        
        # Fallback to ADMIN_SECRET if provided (legacy)
        if settings.ADMIN_SECRET and x_admin_secret == settings.ADMIN_SECRET:
            return {"role": "super_admin", "email": "admin_secret_user"}
            
        if not creds:
            raise HTTPException(401, "Authentication required")
            
        supabase = get_supabase_client()
        try:
            auth_response = supabase.auth.get_user(creds.credentials)
            auth_user = auth_response.user
        except Exception as exc:
            logger.warning("JWT verification failed in admin gate: %s", exc)
            raise HTTPException(401, "Invalid or expired session token")
            
        email = auth_user.email
        if not email:
            raise HTTPException(403, "User email not available")
            
        admin_row = supabase.table("admins").select("*").eq("email", email).execute()
        if not admin_row.data:
            raise HTTPException(403, "Not an admin")
            
        user_role = admin_row.data[0]["role"]
        roles_order = {"viewer": 0, "editor": 1, "super_admin": 2}
        
        if roles_order.get(user_role, -1) < roles_order.get(role, 0):
            raise HTTPException(403, f"Insufficient role. Requires {role}")
            
        return admin_row.data[0]
        
    return _require_admin
