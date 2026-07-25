"""
reset_chroma.py — One-time utility to delete the stale ChromaDB collection.

The 'nagrik_schemes' collection was built with 768-dim embeddings using the
old google-generativeai wrapper.  The replacement CustomGenAiEmbeddingFunction
uses gemini-embedding-2 which returns 3072 dims, causing:
  chromadb.errors.InvalidArgumentError: Collection expecting embedding with
  dimension of 768, got 3072

Run this once from the backend directory to wipe the stale collection.
Then re-ingest via: python scripts/ingest.py  (or whatever your ingestion script is)
"""
import os
import sys

# Make sure we can import app modules
sys.path.insert(0, os.path.dirname(__file__))

from app.ingestion.embedder import get_chroma_client

COLLECTION_NAME = "nagrik_schemes"

client = get_chroma_client()
existing = [c.name for c in client.list_collections()]
if COLLECTION_NAME in existing:
    client.delete_collection(COLLECTION_NAME)
    print(f"Deleted stale ChromaDB collection '{COLLECTION_NAME}'.")
else:
    print(f"Collection '{COLLECTION_NAME}' does not exist — nothing to delete.")
print("Done. Re-run ingestion to rebuild the collection with 3072-dim embeddings.")
