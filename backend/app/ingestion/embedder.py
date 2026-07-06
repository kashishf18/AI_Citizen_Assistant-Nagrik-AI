import os
from typing import List, Dict, Any
import chromadb
from chromadb.utils import embedding_functions
from app.core.config import settings

def get_chroma_client():
    """Returns a persistent ChromaDB client."""
    persist_dir = os.path.join(os.getcwd(), settings.CHROMA_PERSIST_DIR)
    os.makedirs(persist_dir, exist_ok=True)
    return chromadb.PersistentClient(path=persist_dir)

class MockEmbeddingFunction:
    def name(self):
        return "mock"
    def __call__(self, input):
        return [[0.0] * 768 for _ in input]
    def embed_query(self, input):
        return self.__call__(input)
    def embed_documents(self, input):
        return self.__call__(input)

import math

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
    # embedding_functions returns a list of embeddings
    embeddings = func([text])
    return embeddings[0]


def get_embedding_function():
    """
    Returns the embedding function to be used by ChromaDB.
    Uses Gemini text-embedding-004 as per the Phase 2 plan.
    """
    api_key = settings.GEMINI_API_KEY
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set. Cannot initialize embedding function.")
    
    if api_key == "dummy_key":
        return MockEmbeddingFunction()
    
    return embedding_functions.GoogleGenerativeAiEmbeddingFunction(
        api_key=api_key,
        model_name="models/text-embedding-004"
    )

def embed_and_store_chunks(chunks: List[Dict[str, Any]], collection_name: str = "nagrik_schemes"):
    """
    Takes a list of chunks (with text and metadata), generates embeddings, 
    and stores them in ChromaDB.
    """
    if not chunks:
        print("No chunks provided to embed.")
        return
        
    client = get_chroma_client()
    embedding_func = get_embedding_function()
    
    # Get or create the collection
    collection = client.get_or_create_collection(
        name=collection_name,
        embedding_function=embedding_func
    )
    
    # Prepare data for ChromaDB
    ids = []
    documents = []
    metadatas = []
    
    for i, chunk in enumerate(chunks):
        # Create a unique ID for each chunk using filename and index
        filename = chunk["metadata"]["filename"]
        chunk_id = f"{filename}_chunk_{i}"
        
        ids.append(chunk_id)
        documents.append(chunk["text"])
        metadatas.append(chunk["metadata"])
    
    # Upsert into Chroma (batching might be needed for very large lists, 
    # but our mock corpus is small enough for a single call)
    collection.upsert(
        ids=ids,
        documents=documents,
        metadatas=metadatas
    )
    print(f"Successfully upserted {len(chunks)} chunks into ChromaDB collection '{collection_name}'.")
