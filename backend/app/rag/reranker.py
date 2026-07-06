import logging
import math
from typing import List, Dict, Any
from sentence_transformers import CrossEncoder
from app.core.config import settings

logger = logging.getLogger(__name__)

# Initialize reranker lazily to save startup time
_reranker = None

def get_reranker():
    global _reranker
    if _reranker is None:
        # BAAI/bge-reranker-base is highly accurate for RAG
        logger.info("Loading cross-encoder model: BAAI/bge-reranker-base")
        _reranker = CrossEncoder('BAAI/bge-reranker-base')
    return _reranker

def sigmoid(x: float) -> float:
    return 1 / (1 + math.exp(-x))

def get_confidence_bucket(score: float) -> str:
    """
    Maps a normalized score (0-1) to a confidence bucket.
    """
    if score >= settings.RERANKER_HIGH_THRESHOLD:
        return "high"
    elif score >= settings.RERANKER_MEDIUM_THRESHOLD:
        return "medium"
    else:
        return "low"

def rerank(query: str, candidates: List[Dict[str, Any]], top_k: int = 5) -> Dict[str, Any]:
    """
    Reranks a list of candidate documents against the query.
    
    Returns:
    {
        "chunks": list of top chunks,
        "abstained": bool,
        "confidence": "high" | "medium" | "low",
        "top_score": float
    }
    """
    if not candidates:
        return {
            "chunks": [],
            "abstained": True,
            "confidence": "low",
            "top_score": -999.0
        }
        
    reranker = get_reranker()
    
    # Prepare pairs of (query, document_text)
    pairs = [[query, doc["text"]] for doc in candidates]
    
    # Get scores (higher is better)
    scores = reranker.predict(pairs)
    
    # Attach scores and sort
    for i, candidate in enumerate(candidates):
        raw_logit = float(scores[i])
        candidate["rerank_score"] = sigmoid(raw_logit)
        
    ranked_candidates = sorted(candidates, key=lambda x: x["rerank_score"], reverse=True)
    
    top_score = ranked_candidates[0]["rerank_score"]
    
    # Check abstain threshold
    if top_score < settings.RERANKER_ABSTAIN_THRESHOLD:
        logger.info(f"Reranker score {top_score} below threshold {settings.RERANKER_ABSTAIN_THRESHOLD}. Abstaining.")
        return {
            "chunks": [],
            "abstained": True,
            "confidence": "low",
            "top_score": top_score
        }
        
    confidence = get_confidence_bucket(top_score)
    
    return {
        "chunks": ranked_candidates[:top_k],
        "abstained": False,
        "confidence": confidence,
        "top_score": top_score
    }
