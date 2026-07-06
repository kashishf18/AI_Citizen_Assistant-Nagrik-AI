from typing import List, Dict, Any
from langchain_text_splitters import RecursiveCharacterTextSplitter

def chunk_documents(documents: List[Dict[str, Any]], chunk_size: int = 500, chunk_overlap: int = 75) -> List[Dict[str, Any]]:
    """
    Takes a list of documents (from pdf_loader) and splits them into smaller overlapping chunks.
    Preserves filename and page_num metadata for each chunk.
    
    Returns a list of chunks:
    {
        "text": str,
        "metadata": {
            "filename": str,
            "page_num": int
        }
    }
    """
    # Initialize the text splitter (using characters instead of tokens for simplicity and speed)
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n\n", "\n", ".", " ", ""]
    )
    
    chunks = []
    
    for doc in documents:
        filename = doc["filename"]
        for page in doc["pages"]:
            page_text = page["text"]
            page_num = page["page_num"]
            
            # Split the text of this specific page
            page_chunks = text_splitter.split_text(page_text)
            
            for chunk_text in page_chunks:
                chunks.append({
                    "text": chunk_text,
                    "metadata": {
                        "filename": filename,
                        "page_num": page_num
                    }
                })
                
    return chunks
