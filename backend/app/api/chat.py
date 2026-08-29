import re
import logging
from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from typing import List, Optional

from app.rag.query_rewriter import rewrite_query
from app.rag.retriever import retrieve
from app.rag.reranker import rerank
from app.rag.generator import generate_answer
from app.core.security import try_get_user
from app.core.limiter import limiter

router = APIRouter()
logger = logging.getLogger(__name__)


class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = None
    session_id: Optional[str] = None  # frontend may pass an existing session ID


class SourceItem(BaseModel):
    document: str
    page: int
    confidence: float
    official_url: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    language: str
    sources: List[SourceItem]
    confidence: str
    abstained: bool
    session_id: Optional[str] = None  # echoed back so frontend can track conversation
    message_id: Optional[str] = None


def detect_language(text: str) -> str:
    """Simple heuristic to detect Hindi vs English based on Devanagari unicode range."""
    devanagari_pattern = re.compile(r'[\u0900-\u097F]')
    if devanagari_pattern.search(text):
        return "hi"
    return "en"


def _persist_chat(
    user_id: str,
    session_id: Optional[str],
    user_message: str,
    assistant_answer: str,
    sources: List[SourceItem],
) -> Optional[str]:
    """
    Persist chat messages to Supabase.
    Fail-soft: returns None on any error so the caller never blocks on this.
    Returns the session_id (created or reused) on success.
    """
    try:
        from app.db.supabase_client import get_supabase_client
        supabase = get_supabase_client()
        if supabase is None:
            return None

        # Reuse existing session or create one per conversation
        if not session_id:
            new_session = (
                supabase.table("chat_sessions")
                .insert({"user_id": user_id})
                .execute()
            )
            session_id = new_session.data[0]["id"]

        sources_json = [s.dict() for s in sources]
        res = supabase.table("chat_messages").insert([
            {"session_id": session_id, "role": "user", "content": user_message},
            {"session_id": session_id, "role": "assistant", "content": assistant_answer, "sources": sources_json},
        ]).execute()

        return session_id, res.data[1]["id"]

    except Exception as exc:  # noqa: BLE001
        # Persistence failure must never break the core chat feature
        logger.warning("Chat persistence failed (fail-soft): %s", exc)
        return None, None


@router.post("/chat", response_model=ChatResponse, tags=["RAG"])
@limiter.limit("20/minute")
async def chat_endpoint(
    request: Request,
    payload: ChatRequest,
    user_id: Optional[str] = Depends(try_get_user),
):
    # 1. Determine language
    language = payload.language if payload.language else detect_language(payload.message)

    # 2. Rewrite query (async LLM translator/expander)
    rewritten_query = await rewrite_query(payload.message)

    # 3. Retrieve candidates (BM25 + Vector + RRF) — use 50 to ensure multi-scheme coverage
    candidates = retrieve(rewritten_query, top_k=50)

    # 4. Rerank — top_k=15 ensures multi-scheme answers don't collapse to one scheme
    rerank_result = rerank(payload.message, candidates, top_k=15)

    # 5. Handle Abstention
    if rerank_result["abstained"]:
        abstain_msg = (
            "मुझे आधिकारिक स्रोतों में यह जानकारी नहीं मिली।"
            if language == "hi"
            else "I could not find this information in the official sources."
        )
        return ChatResponse(
            answer=abstain_msg,
            language=language,
            sources=[],
            confidence="low",
            abstained=True,
        )

    top_chunks = rerank_result["chunks"]

    # 6. Extract Sources (unique document/page combinations)
    from app.eligibility_engine.schemes_data import get_all_schemes
    schemes_data = get_all_schemes()
    pdf_to_url = {s["source_pdf"]: s["official_url"] for s in schemes_data if s.get("source_pdf")}

    sources_dict = {}
    for chunk in top_chunks:
        doc = chunk["metadata"]["filename"]
        page = chunk["metadata"]["page_num"]
        score = chunk["rerank_score"]
        key = f"{doc}_{page}"
        if key not in sources_dict:
            sources_dict[key] = SourceItem(
                document=doc, 
                page=page, 
                confidence=round(score, 2),
                official_url=pdf_to_url.get(doc)
            )

    sources = list(sources_dict.values())

    # 7. Generate grounded answer
    answer = await generate_answer(payload.message, language, top_chunks)

    # 8. Persist (fail-soft — never block the response on this)
    returned_session_id = None
    returned_message_id = None
    if user_id:
        returned_session_id, returned_message_id = _persist_chat(
            user_id=user_id,
            session_id=payload.session_id,
            user_message=payload.message,
            assistant_answer=answer,
            sources=sources,
        )

    return ChatResponse(
        answer=answer,
        language=language,
        sources=sources,
        confidence=rerank_result["confidence"],
        abstained=False,
        session_id=returned_session_id,
        message_id=returned_message_id,
    )


@router.get("/chat/history", tags=["RAG"])
async def get_chat_history(user_id: str = Depends(try_get_user)):
    """Fetch all chat sessions and their messages for the current user."""
    if not user_id:
        return {"history": []}
    
    from app.db.supabase_client import get_supabase_client
    supabase = get_supabase_client()
    if not supabase:
        return {"history": []}
        
    try:
        # Fetch sessions
        sessions = (
            supabase.table("chat_sessions")
            .select("id, created_at")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        
        history = []
        for session in sessions.data:
            # Fetch messages for this session
            messages = (
                supabase.table("chat_messages")
                .select("id, role, content, sources, created_at")
                .eq("session_id", session["id"])
                .order("created_at", desc=False)
                .execute()
            )
            history.append({
                "session_id": session["id"],
                "created_at": session["created_at"],
                "messages": messages.data,
            })
            
        return {"history": history}
    except Exception as exc:
        logger.error("Failed to fetch chat history: %s", exc)
        return {"history": []}


@router.delete("/chat/session/{session_id}", tags=["RAG"])
async def delete_chat_session(session_id: str, user_id: str = Depends(try_get_user)):
    """Delete a chat session and all its messages."""
    if not user_id:
        return {"success": False, "error": "Not authenticated"}

    from app.db.supabase_client import get_supabase_client
    supabase = get_supabase_client()
    if not supabase:
        return {"success": False, "error": "Database not initialised"}

    try:
        # Delete messages first, then the session
        supabase.table("chat_messages").delete().eq("session_id", session_id).execute()
        supabase.table("chat_sessions").delete().eq("id", session_id).eq("user_id", user_id).execute()
        return {"success": True}
    except Exception as exc:
        logger.error("Failed to delete chat session %s: %s", session_id, exc)
        return {"success": False, "error": str(exc)}
