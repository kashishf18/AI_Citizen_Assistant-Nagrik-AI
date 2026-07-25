"""
Nagrik AI — AI Citizen Assistant
Backend entry point (Phase 1: Foundation & Setup)

This file initialises the FastAPI application, configures CORS, and mounts
the top-level routers. No business logic lives here — keep it thin.
"""

import logging

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
import asyncio

from app.core.config import settings
from app.core.limiter import limiter
from app.rag.reranker import get_reranker

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Lifespan
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load the heavy cross-encoder reranker model synchronously
    # so the very first chat request doesn't experience a 1-2 min timeout.
    logger.info("Starting up: Preloading Reranker model...")
    try:
        # Run in threadpool to prevent blocking the asyncio event loop
        # which can cause PyTorch deadlocks during initialization
        await asyncio.to_thread(get_reranker)
        logger.info("Reranker model preloaded successfully.")
    except Exception as e:
        logger.error(f"Failed to preload reranker model: {e}")
    yield
    # Shutdown
    logger.info("Shutting down...")

# ---------------------------------------------------------------------------
# App instance
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Nagrik AI — AI Citizen Assistant",
    version="0.1.0",
    description=(
        "A voice-first, multilingual RAG system that turns scattered government "
        "scheme PDFs into personalised, explainable eligibility answers — with "
        "OCR-based document gap analysis and a citation/confidence layer to prevent "
        "hallucination."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS — allow Vite dev server + any production origins from env
# ---------------------------------------------------------------------------
allowed_origins: list[str] = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
]
if settings.ALLOWED_ORIGINS:
    # Env var is a comma-separated string, e.g. "https://nagrik.vercel.app,https://api.nagrik.ai"
    extra = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]
    allowed_origins.extend(extra)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logger.info("CORS allowed origins: %s", allowed_origins)

# ---------------------------------------------------------------------------
# Rate Limiting
# ---------------------------------------------------------------------------
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ---------------------------------------------------------------------------
# Security Headers Middleware
# ---------------------------------------------------------------------------
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    return response

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

from app.api.chat import router as chat_router
from app.api.voice import router as voice_router
from app.api.documents import router as documents_router
from app.api.eligibility import router as eligibility_router
from app.api.user import router as user_router
from app.api.admin import router as admin_router
from app.api.feedback import router as feedback_router

app.include_router(chat_router, prefix="/api")
app.include_router(voice_router)
app.include_router(documents_router)
app.include_router(eligibility_router)
app.include_router(user_router)
app.include_router(admin_router)
app.include_router(feedback_router)

@app.get("/", tags=["root"], summary="API info")

async def root() -> dict:
    """Return basic API metadata so callers can confirm they hit the right service."""
    return {
        "name": "Nagrik AI — AI Citizen Assistant Backend",
        "version": app.version,
        "environment": settings.ENVIRONMENT,
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health", tags=["health"], summary="Health check")
async def health_check() -> dict:
    """
    Lightweight liveness probe.

    Returns HTTP 200 with a fixed JSON body so load-balancers, CI pipelines,
    and the frontend can verify the service is reachable.
    """
    return {"status": "ok", "service": "ai-citizen-assistant-backend"}
