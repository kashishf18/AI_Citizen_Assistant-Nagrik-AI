"""
Embedding utilities for the AI Citizen Assistant RAG pipeline.

Default (FREE): Uses sentence-transformers/all-MiniLM-L6-v2 running
entirely on your machine — no API calls, no rate limits, no cost.

Optional (Gemini): Set USE_GEMINI_EMBEDDINGS=true in your .env to
switch to the Gemini embedding-2 model (requires API quota).
"""
from typing import List, Dict, Any
from pathlib import Path
import math
import os
import chromadb
from chromadb.utils import embedding_functions
from app.core.config import settings


# ---------------------------------------------------------------------------
# ChromaDB client
# ---------------------------------------------------------------------------

def get_chroma_client():
    """Returns a persistent ChromaDB client.

    Relative paths are anchored to the repository root so the API, tests, and
    scripts all open the same index regardless of their working directory.
    """
    persist_setting = Path(settings.CHROMA_PERSIST_DIR)
    if persist_setting.is_absolute():
        persist_dir = persist_setting
    else:
        repo_root = Path(__file__).resolve().parents[3]
        persist_dir = repo_root / persist_setting
    persist_dir.mkdir(parents=True, exist_ok=True)
    return chromadb.PersistentClient(path=str(persist_dir))


# ---------------------------------------------------------------------------
# Embedding functions
# ---------------------------------------------------------------------------

class MockEmbeddingFunction:
    """Zero-vector mock — used when GEMINI_API_KEY=dummy_key (tests only)."""
    def name(self):
        return "mock"

    def __call__(self, input: List[str]) -> List[List[float]]:
        return [[0.0] * 384 for _ in input]

    def embed_query(self, input):
        return self.__call__([input])[0]

    def embed_documents(self, input):
        return self.__call__(input)


def get_local_embedding_function():
    """
    Returns ChromaDB's built-in SentenceTransformerEmbeddingFunction.
    Uses all-MiniLM-L6-v2 — runs 100% locally, no API key, no cost.
    Model is ~23 MB and cached after the first download.
    """
    from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
    return SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2", device="cpu")


class CustomGenAiEmbeddingFunction(embedding_functions.EmbeddingFunction):
    """
    Optional Gemini-based embedder. Only used when USE_GEMINI_EMBEDDINGS=true.
    Free tier: 100 req/min — sleep between calls to avoid 429 errors.
    """
    def __init__(self, api_key: str, model_name: str = "gemini-embedding-2"):
        from google import genai
        self.client = genai.Client(api_key=api_key)
        self.model_name = model_name

    def __call__(self, input: List[str]) -> List[List[float]]:
        import time
        embeddings = []
        for text in input:
            for attempt in range(5):
                try:
                    result = self.client.models.embed_content(
                        model=self.model_name,
                        contents=text
                    )
                    embeddings.append(result.embeddings[0].values)
                    time.sleep(0.65)  # ~92 req/min — safely under the 100 limit
                    break
                except Exception as e:
                    err = str(e)
                    if "429" in err or "RESOURCE_EXHAUSTED" in err:
                        wait = 60 * (attempt + 1)
                        print(f"[RATE LIMIT] Waiting {wait}s before retry (attempt {attempt+1}/5)...", flush=True)
                        time.sleep(wait)
                    else:
                        raise
        return embeddings


# ---------------------------------------------------------------------------
# Public factory
# ---------------------------------------------------------------------------

def get_embedding_function():
    """
    Returns the active embedding function.

    Logic:
      1. dummy_key  -> MockEmbeddingFunction (tests only)
      2. USE_GEMINI_EMBEDDINGS=true -> CustomGenAiEmbeddingFunction (paid/rate-limited)
      3. default -> ChromaDB's SentenceTransformerEmbeddingFunction (FREE, local)
    """
    api_key = settings.GEMINI_API_KEY

    if not api_key or api_key == "dummy_key":
        return MockEmbeddingFunction()

    use_gemini = os.environ.get("USE_GEMINI_EMBEDDINGS", "false").lower() == "true"
    if use_gemini:
        print("[EMBED] Using Gemini API embeddings (USE_GEMINI_EMBEDDINGS=true).", flush=True)
        return CustomGenAiEmbeddingFunction(api_key=api_key, model_name="gemini-embedding-2")

    # Default: free, local, no API calls
    return get_local_embedding_function()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Compute cosine similarity between two vectors."""
    dot = sum(a * b for a, b in zip(v1, v2))
    norm1 = math.sqrt(sum(a * a for a in v1))
    norm2 = math.sqrt(sum(b * b for b in v2))
    if norm1 == 0 or norm2 == 0:
        return 0.0
    return dot / (norm1 * norm2)


async def embed_text(text: str) -> List[float]:
    """Generates an embedding for a single text string."""
    func = get_embedding_function()
    return func([text])[0]


# ---------------------------------------------------------------------------
# Main indexing function
# ---------------------------------------------------------------------------

def embed_and_store_chunks(chunks: List[Dict[str, Any]], collection_name: str = "nagrik_schemes"):
    """
    Takes a list of chunks (with text and metadata), generates embeddings,
    and stores them in ChromaDB using batched upserts.
    """
    if not chunks:
        print("No chunks provided to embed.")
        return

    client = get_chroma_client()
    embedding_func = get_embedding_function()

    # Delete old collection so dimension mismatches don't cause errors
    # (switching from Gemini 3072-dim to local 384-dim requires a fresh collection)
    try:
        existing = [c.name for c in client.list_collections()]
        if collection_name in existing:
            client.delete_collection(collection_name)
            print(f"[EMBED] Deleted old '{collection_name}' collection (dimension reset).", flush=True)
    except Exception:
        pass

    collection = client.get_or_create_collection(
        name=collection_name,
        embedding_function=embedding_func
    )

    # Build flat lists
    ids, documents, metadatas = [], [], []
    for i, chunk in enumerate(chunks):
        filename = chunk["metadata"]["filename"]
        ids.append(f"{filename}_chunk_{i}")
        documents.append(chunk["text"])
        metadatas.append(chunk["metadata"])

    # Batch upsert (500 docs per batch — local model can handle this easily)
    BATCH_SIZE = 500
    total_batches = (len(ids) + BATCH_SIZE - 1) // BATCH_SIZE
    for batch_idx in range(total_batches):
        start = batch_idx * BATCH_SIZE
        end = min(start + BATCH_SIZE, len(ids))
        collection.upsert(
            ids=ids[start:end],
            documents=documents[start:end],
            metadatas=metadatas[start:end]
        )
        print(f"[EMBED] Batch {batch_idx+1}/{total_batches} -> {end}/{len(ids)} chunks indexed", flush=True)

    print(f"[EMBED] Done! {len(chunks)} chunks stored in ChromaDB collection '{collection_name}'.", flush=True)
