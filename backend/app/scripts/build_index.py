import os
import sys
from unittest.mock import patch

# Add the backend directory to sys.path so we can import from app
backend_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if backend_root not in sys.path:
    sys.path.insert(0, backend_root)

from app.scripts.pdf_extract import extract_text_from_pdf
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

def build_index():
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    raw_pdfs_dir = os.path.join(backend_dir, "data", "raw_pdfs")
    raw_txt_dir = os.path.join(backend_dir, "data", "raw_txt")
    
    import glob
    documents = []
    
    # 1. Load PDFs
    if os.path.exists(raw_pdfs_dir):
        print(f"Loading PDFs from {raw_pdfs_dir}...")
        pdf_files = glob.glob(os.path.join(raw_pdfs_dir, "*.pdf"))
        for pdf_path in pdf_files:
            filename = os.path.basename(pdf_path)
            pages_data = extract_text_from_pdf(pdf_path)
            if pages_data:
                pages = []
                for p in pages_data:
                    pages.append({
                        "page_num": p["page"] + 1,
                        "text": p["text"],
                        "method": p["method"]
                    })
                documents.append({
                    "filename": filename,
                    "pages": pages
                })
                
    # 2. Load Scraped Text files (from scrape_myscheme.py)
    if os.path.exists(raw_txt_dir):
        print(f"Loading scraped text files from {raw_txt_dir}...")
        txt_files = glob.glob(os.path.join(raw_txt_dir, "*.txt"))
        for txt_path in txt_files:
            filename = os.path.basename(txt_path)
            try:
                with open(txt_path, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read().strip()
                if content:
                    documents.append({
                        "filename": filename,
                        "pages": [{"page_num": 1, "text": content, "method": "scraped_txt"}]
                    })
            except Exception as e:
                print(f"Error reading {filename}: {e}")

    print(f"Loaded {len(documents)} total documents for indexing.")
    
    if not documents:
        print("No documents found. Please add PDFs to data/raw_pdfs/ or run scrape_myscheme.py!")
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
        # In chunker.py, the metadata dict contains "filename"
        source = c["metadata"].get("filename", "unknown")
        doc_chunks[source] += 1

        # We will assume chunker doesn't pass 'method' without modifying it.
        # Let's modify the return to just summarize. We can grab methods from the original documents.
        
    # Get methods from documents
    method_by_file = {}
    for doc in documents:
        methods = list(set([p.get("method", "unknown") for p in doc["pages"]]))
        method_by_file[doc["filename"]] = ",".join(methods)

    return {
        "indexed_documents": [
            {
                "filename": os.path.basename(source), 
                "chunk_count": count,
                "method": method_by_file.get(os.path.basename(source), "unknown")
            }
            for source, count in doc_chunks.items()
        ]
    }

if __name__ == "__main__":
    build_index()
