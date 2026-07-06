from typing import List, Dict, Any
from rank_bm25 import BM25Okapi
from app.ingestion.embedder import get_chroma_client, get_embedding_function

def reciprocal_rank_fusion(vector_results: List[Dict[str, Any]], bm25_results: List[Dict[str, Any]], k: int = 60) -> List[Dict[str, Any]]:
    """
    Fuses two ranked lists using Reciprocal Rank Fusion (RRF).
    Score = 1 / (k + rank)
    """
    rrf_scores = {}
    
    # Process vector results
    for rank, item in enumerate(vector_results):
        doc_id = item["id"]
        if doc_id not in rrf_scores:
            rrf_scores[doc_id] = {"score": 0.0, "item": item}
        rrf_scores[doc_id]["score"] += 1.0 / (k + rank + 1)
        
    # Process BM25 results
    for rank, item in enumerate(bm25_results):
        doc_id = item["id"]
        if doc_id not in rrf_scores:
            rrf_scores[doc_id] = {"score": 0.0, "item": item}
        rrf_scores[doc_id]["score"] += 1.0 / (k + rank + 1)
        
    # Sort by RRF score descending
    fused_results = sorted(rrf_scores.values(), key=lambda x: x["score"], reverse=True)
    
    return [res["item"] for res in fused_results]

def retrieve(query: str, top_k: int = 15, collection_name: str = "nagrik_schemes") -> List[Dict[str, Any]]:
    """
    Performs hybrid retrieval combining Vector Search and BM25 using RRF.
    """
    client = get_chroma_client()
    embedding_func = get_embedding_function()
    
    try:
        collection = client.get_collection(
            name=collection_name, 
            embedding_function=embedding_func
        )
    except Exception:
        # Collection might not exist yet
        return []
        
    # 1. Vector Search
    vector_search_res = collection.query(
        query_texts=[query],
        n_results=top_k
    )
    
    vector_candidates = []
    if vector_search_res["ids"] and vector_search_res["ids"][0]:
        ids = vector_search_res["ids"][0]
        docs = vector_search_res["documents"][0]
        metas = vector_search_res["metadatas"][0]
        for i in range(len(ids)):
            vector_candidates.append({
                "id": ids[i],
                "text": docs[i],
                "metadata": metas[i]
            })
            
    # 2. BM25 Search
    # Fetch all documents (acceptable for small corpus in Phase 2)
    all_data = collection.get()
    
    bm25_candidates = []
    if all_data["ids"]:
        tokenized_corpus = [doc.split(" ") for doc in all_data["documents"]]
        bm25 = BM25Okapi(tokenized_corpus)
        
        tokenized_query = query.split(" ")
        doc_scores = bm25.get_scores(tokenized_query)
        
        # Get top_k by score
        top_indices = sorted(range(len(doc_scores)), key=lambda i: doc_scores[i], reverse=True)[:top_k]
        
        for idx in top_indices:
            # Only include if score > 0
            if doc_scores[idx] > 0:
                bm25_candidates.append({
                    "id": all_data["ids"][idx],
                    "text": all_data["documents"][idx],
                    "metadata": all_data["metadatas"][idx]
                })
                
    # 3. Fuse Results
    fused_candidates = reciprocal_rank_fusion(vector_candidates, bm25_candidates)
    
    # Return top K from fused results
    return fused_candidates[:top_k]
