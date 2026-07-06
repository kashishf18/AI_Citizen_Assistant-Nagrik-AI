import os
import shutil
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.core.security import require_admin
from app.db.supabase_client import get_supabase_client
from app.scripts.build_index import build_index

router = APIRouter(prefix="/api/admin", tags=["admin"])

RAW_PDF_DIR = "data/raw_pdfs"


@router.post("/upload-pdf", dependencies=[Depends(require_admin("editor"))])
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are accepted")

    os.makedirs(RAW_PDF_DIR, exist_ok=True)
    dest_path = os.path.join(RAW_PDF_DIR, file.filename)
    
    with open(dest_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    supabase = get_supabase_client()
    if supabase:
        supabase.table("kb_documents").upsert({
            "filename": file.filename,
            "status": "pending",
        }, on_conflict="filename").execute()

    return {"status": "uploaded", "filename": file.filename, "note": "Run /reindex to activate this document"}


@router.delete("/documents/{filename}", dependencies=[Depends(require_admin("editor"))])
async def delete_document(filename: str):
    path = os.path.join(RAW_PDF_DIR, filename)
    if os.path.exists(path):
        os.remove(path)

    supabase = get_supabase_client()
    if supabase:
        supabase.table("kb_documents").update({"status": "deleted"}).eq("filename", filename).execute()

    return {"status": "deleted", "filename": filename, "note": "Run /reindex to rebuild the vector index without this document"}


@router.post("/reindex", dependencies=[Depends(require_admin("editor"))])
async def reindex():
    try:
        result = build_index()
        supabase = get_supabase_client()
        if supabase:
            for doc in result.get("indexed_documents", []):
                supabase.table("kb_documents").upsert({
                    "filename": doc["filename"],
                    "chunk_count": doc["chunk_count"],
                    "method": doc.get("method", "unknown"),
                    "status": "active",
                }, on_conflict="filename").execute()
        return {"status": "reindexed", **result}
    except Exception as e:
        raise HTTPException(500, f"Reindex failed: {e}")


@router.get("/analytics", dependencies=[Depends(require_admin("viewer"))])
async def analytics():
    supabase = get_supabase_client()
    if not supabase:
        return {"total_queries": 0, "top_schemes": [], "satisfaction_pct": None, "total_feedback_count": 0}

    total_messages = supabase.table("chat_messages").select("id", count="exact").eq("role", "user").execute()
    all_messages = supabase.table("chat_messages").select("content").eq("role", "user").execute()

    from app.eligibility_engine.schemes_data import SCHEMES
    from app.ingestion.embedder import embed_text, cosine_similarity

    scheme_catalog = {s["name"]: s["description"] for s in SCHEMES}
    
    # Simple in-memory cache for scheme embeddings (computed once)
    if not hasattr(analytics, "scheme_embeddings"):
        analytics.scheme_embeddings = {name: await embed_text(desc) for name, desc in scheme_catalog.items()}
    
    scores = {name: 0.0 for name in scheme_catalog}

    for msg in all_messages.data:
        content = msg["content"] or ""
        if len(content.strip()) < 5:
            continue
        msg_emb = await embed_text(content)
        for name, emb in analytics.scheme_embeddings.items():
            sim = cosine_similarity(msg_emb, emb)
            if sim > 0.55:  # relevance threshold
                scores[name] += sim

    top_schemes = sorted(scores.items(), key=lambda x: -x[1])[:5]

    feedback_rows = supabase.table("feedback").select("rating").execute()
    ratings = [r["rating"] for r in feedback_rows.data]
    satisfaction_pct = (sum(1 for r in ratings if r > 0) / len(ratings) * 100) if ratings else None

    return {
        "total_queries": total_messages.count if hasattr(total_messages, 'count') and total_messages.count is not None else len(all_messages.data),
        "top_schemes": top_schemes,
        "satisfaction_pct": satisfaction_pct,
        "total_feedback_count": len(ratings),
    }


@router.get("/documents", dependencies=[Depends(require_admin("viewer"))])
async def get_documents():
    supabase = get_supabase_client()
    if not supabase:
        return {"documents": []}
    
    docs = supabase.table("kb_documents").select("*").neq("status", "deleted").execute()
    return {"documents": docs.data}


@router.get("/feedback/export", dependencies=[Depends(require_admin("viewer"))])
async def export_feedback():
    supabase = get_supabase_client()
    if not supabase:
        return {"feedback": []}
    rows = supabase.table("feedback").select("*").order("created_at", desc=True).execute()
    return {"feedback": rows.data}
