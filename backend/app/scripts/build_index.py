import os
import sys
from unittest.mock import patch

# Add the backend directory to sys.path so we can import from app
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))

from app.ingestion.pdf_loader import load_pdfs_from_directory
from app.ingestion.chunker import chunk_documents
from app.ingestion.embedder import embed_and_store_chunks
from app.core.config import settings

class MockEmbeddingFunction:
    """A mock embedding function for testing without a real API key."""
    def name(self):
        return "mock"
        
    def __call__(self, input):
        # Return a 768-dimensional zero vector for each input
        return [[0.0] * 768 for _ in input]

        return [[0.0] * 768 for _ in input]

def build_index():
    raw_pdfs_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data", "raw_pdfs")
    
    print(f"Loading PDFs from {raw_pdfs_dir}...")
    documents = load_pdfs_from_directory(raw_pdfs_dir)
    print(f"Loaded {len(documents)} documents.")
    
    if not documents:
        print("No documents found. Please add PDFs to data/raw_pdfs/")
        return {"indexed_documents": []}
        
    print("Chunking documents...")
    chunks = chunk_documents(documents, chunk_size=500, chunk_overlap=75)
    print(f"Created {len(chunks)} chunks.")
    
    print("Embedding and storing chunks in ChromaDB...")
    
    # If using a dummy key, mock the embedding function to avoid API errors during scaffold tests
    if settings.GEMINI_API_KEY == "dummy_key":
        print("Using Mock Embeddings (dummy_key detected).")
        with patch('app.ingestion.embedder.get_embedding_function', return_value=MockEmbeddingFunction()):
            embed_and_store_chunks(chunks)
    else:
        embed_and_store_chunks(chunks)
        
    print("Index build complete!")
    
    from collections import defaultdict
    doc_chunks = defaultdict(int)
    for c in chunks:
        doc_chunks[c.metadata["source"]] += 1

    return {
        "indexed_documents": [
            {"filename": os.path.basename(source), "chunk_count": count}
            for source, count in doc_chunks.items()
        ]
    }

if __name__ == "__main__":
    build_index()
