import re
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from app.rag.query_rewriter import rewrite_query
from app.rag.retriever import retrieve
from app.rag.reranker import rerank
from app.rag.generator import generate_answer

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = None

class SourceItem(BaseModel):
    document: str
    page: int
    confidence: float

class ChatResponse(BaseModel):
    answer: str
    language: str
    sources: List[SourceItem]
    confidence: str
    abstained: bool

def detect_language(text: str) -> str:
    """
    Simple heuristic to detect Hindi vs English based on Devanagari unicode range.
    """
    devanagari_pattern = re.compile(r'[\u0900-\u097F]')
    if devanagari_pattern.search(text):
        return "hi"
    return "en"

@router.post("/chat", response_model=ChatResponse, tags=["RAG"])
async def chat_endpoint(request: ChatRequest):
    # 1. Determine language
    language = request.language if request.language else detect_language(request.message)
    
    # 2. Rewrite query (pass-through for now)
    rewritten_query = rewrite_query(request.message)
    
    # 3. Retrieve candidates (BM25 + Vector + RRF)
    # Get top 20 candidates for reranking
    candidates = retrieve(rewritten_query, top_k=20)
    
    # 4. Rerank
    # Keep top 3 to 5 chunks for LLM context
    rerank_result = rerank(rewritten_query, candidates, top_k=5)
    
    # 5. Handle Abstention
    if rerank_result["abstained"]:
        abstain_msg = "मुझे आधिकारिक स्रोतों में यह जानकारी नहीं मिली।" if language == "hi" else "I could not find this information in the official sources."
        return ChatResponse(
            answer=abstain_msg,
            language=language,
            sources=[],
            confidence="low",
            abstained=True
        )
        
    top_chunks = rerank_result["chunks"]
    
    # 6. Extract Sources
    # We want unique document/page combinations
    sources_dict = {}
    for chunk in top_chunks:
        doc = chunk["metadata"]["filename"]
        page = chunk["metadata"]["page_num"]
        score = chunk["rerank_score"]
        
        # Normalize score for display (sigmoid-like or raw, here we just pass raw score or cap it)
        # BGE reranker scores are raw logits, usually around -5 to +5. Let's normalize loosely.
        # But for now, we'll just pass the raw score as per contract simplicity.
        key = f"{doc}_{page}"
        if key not in sources_dict:
            sources_dict[key] = SourceItem(document=doc, page=page, confidence=round(score, 2))
    
    sources = list(sources_dict.values())
    
    # 7. Generate grounded answer
    answer = generate_answer(rewritten_query, language, top_chunks)
    
    return ChatResponse(
        answer=answer,
        language=language,
        sources=sources,
        confidence=rerank_result["confidence"],
        abstained=False
    )
