import re
from functools import lru_cache
from pathlib import Path
from typing import List, Dict, Any
from rank_bm25 import BM25Okapi
from app.ingestion.embedder import get_chroma_client, get_embedding_function
from app.ingestion.chunker import chunk_documents
from app.scripts.pdf_extract import extract_text_from_pdf


_STOPWORDS = {
    "a", "an", "and", "are", "as", "about", "for", "from", "how", "i", "in",
    "is", "it", "ke", "ka", "ki", "kya", "of", "on", "or", "program",
    "scheme", "schemes", "the", "to", "what", "who", "with", "yojana",
    "के", "का", "की", "क्या", "है", "में", "तहत", "कितना", "मिलता",
}


def _tokenize(text: str) -> List[str]:
    normalized = text.lower()
    hindi_terms = {
        "आयुष्मान": " ayushman ",
        "भारत": " bharat ",
        "योजना": " yojana ",
        "किसान": " kisan ",
        "छात्रवृत्ति": " scholarship ",
        "कवर": " cover ",
    }
    for source, target in hindi_terms.items():
        normalized = normalized.replace(source, target)
    normalized = normalized.replace("yojna", "yojana")
    normalized = normalized.replace("kishan", "kisan")
    return [
        token
        for token in re.findall(r"[a-z0-9\u0900-\u097f]+", normalized)
        if token not in _STOPWORDS and len(token) > 1
    ]


@lru_cache(maxsize=1)
def _load_local_pdf_candidates() -> List[Dict[str, Any]]:
    """Load bundled sample PDFs and scraped text documents directly when the Chroma index is empty or in fallback mode."""
    repo_root = Path(__file__).resolve().parents[3]
    raw_pdfs_dir = repo_root / "data" / "raw_pdfs"
    raw_txt_dir = repo_root / "data" / "raw_txt"
    documents = []

    if raw_pdfs_dir.exists():
        for pdf_path in sorted(raw_pdfs_dir.glob("*.pdf")):
            pages = []
            for page in extract_text_from_pdf(str(pdf_path)):
                pages.append({
                    "page_num": page["page"] + 1,
                    "text": page["text"],
                })
            if pages:
                documents.append({"filename": pdf_path.name, "pages": pages})

    if raw_txt_dir.exists():
        for txt_path in sorted(raw_txt_dir.glob("*.txt")):
            try:
                content = txt_path.read_text(encoding="utf-8", errors="ignore").strip()
                if content:
                    documents.append({
                        "filename": txt_path.name,
                        "pages": [{"page_num": 1, "text": content}]
                    })
            except Exception:
                pass

    candidates = []
    for idx, chunk in enumerate(chunk_documents(documents, chunk_size=700, chunk_overlap=100)):
        candidates.append({
            "id": f"{chunk['metadata']['filename']}_local_{idx}",
            "text": chunk["text"],
            "metadata": chunk["metadata"],
        })
    return candidates


def boost_by_entities(query: str, candidates: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    if not candidates:
        return candidates
    query_lower = query.lower()
    category_keywords = {
        "agriculture": ["farmer", "farming", "crop", "agriculture", "land", "kisan", "खेती", "किसान", "fasal", "फसल"],
        "education": ["student", "study", "education", "school", "college", "scholarship", "पढ़ाई", "छात्र", "matric"],
        "health": ["health", "hospital", "medical", "treatment", "ill", "disease", "अस्पताल", "बीमारी", "delivery", "pregnant", "janani"],
        "housing": ["house", "housing", "home", "building", "gramin", "awas", "घर", "आवास", "awas"],
        "women": ["girl", "daughter", "women", "female", "sukanya", "बेटी", "महिला", "samriddhi", "sukanya"],
        "employment": ["business", "loan", "mudra", "entrepreneur", "startup", "ऋण", "लोन", "व्यापार", "self-employed"],
        "disability": ["disability", "disabled", "handicap", "wheelchair", "udid", "विकलांग", "दिव्यांग", "nhfdc"],
        "pension": ["pension", "retire", "retired", "old age", "senior", "pensioner", "पेंशन", "बुजुर्ग", "वृद्धावस्था"],
    }
    matched_categories = set()
    for cat, keywords in category_keywords.items():
        if any(kw in query_lower for kw in keywords):
            matched_categories.add(cat)
            
    age_match = re.search(r"\b(\d{1,2})\s*(?:year|yr|age|old|साल|वर्ष|उम्र)", query_lower)
    if not age_match:
        age_match = re.search(r"\b(?:age|aged)\s*(\d{1,2})\b", query_lower)
    user_age = int(age_match.group(1)) if age_match else None
    
    try:
        from app.eligibility_engine.schemes_data import get_all_schemes
        schemes = get_all_schemes()
        pdf_to_scheme = {s["source_pdf"]: s for s in schemes if s.get("source_pdf")}
    except Exception:
        pdf_to_scheme = {}
        
    boosted = []
    others = []
    for item in candidates:
        filename = item.get("metadata", {}).get("filename", "")
        scheme = pdf_to_scheme.get(filename)
        is_match = False
        if scheme:
            if scheme["category"] in matched_categories:
                is_match = True
            if user_age is not None:
                min_age = scheme.get("min_age")
                max_age = scheme.get("max_age")
                if min_age is not None and user_age < min_age:
                    is_match = False
                elif max_age is not None and user_age > max_age:
                    is_match = False
                elif min_age is not None or max_age is not None:
                    is_match = True
        if is_match:
            boosted.append(item)
        else:
            others.append(item)
    return boosted + others


def _fallback_retrieve(query: str, top_k: int) -> List[Dict[str, Any]]:
    candidates = _load_local_pdf_candidates()
    if not candidates:
        return []

    tokenized_query = _tokenize(query)
    if not tokenized_query:
        return []

    tokenized_corpus = [_tokenize(doc["text"]) + _tokenize(doc["metadata"]["filename"]) for doc in candidates]
    bm25 = BM25Okapi(tokenized_corpus)
    scores = bm25.get_scores(tokenized_query)
    top_indices = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:top_k * 2]

    retrieved = [
        candidates[idx]
        for idx in top_indices
        if scores[idx] > 0
    ]
    return boost_by_entities(query, retrieved)[:top_k]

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
    try:
        client = get_chroma_client()
        embedding_func = get_embedding_function()
        collection = client.get_collection(
            name=collection_name, 
            embedding_function=embedding_func
        )
    except Exception:
        return _fallback_retrieve(query, top_k)

    if collection.count() == 0:
        return _fallback_retrieve(query, top_k)
        
    # 1. Vector Search
    try:
        vector_search_res = collection.query(
            query_texts=[query],
            n_results=min(top_k * 2, collection.count() or 1)
        )
    except Exception as vec_err:
        import logging
        logging.getLogger(__name__).warning(
            "ChromaDB vector query failed (returning empty): %s", vec_err
        )
        return []
    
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
        
        # Get top_k * 2 by score to allow boosting room
        top_indices = sorted(range(len(doc_scores)), key=lambda i: doc_scores[i], reverse=True)[:top_k * 2]
        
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
    
    # Apply entity boosting and return top K
    boosted_candidates = boost_by_entities(query, fused_candidates)
    return boosted_candidates[:top_k]
