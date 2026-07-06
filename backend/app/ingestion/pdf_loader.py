import os
import glob
from typing import List, Dict, Any
from pypdf import PdfReader

def load_pdfs_from_directory(directory_path: str) -> List[Dict[str, Any]]:
    """
    Loads all PDFs from the specified directory and extracts text along with page metadata.
    
    Returns a list of documents. Each document is a dict:
    {
        "filename": str,
        "pages": [
            {"page_num": int, "text": str}, ...
        ]
    }
    """
    documents = []
    pdf_files = glob.glob(os.path.join(directory_path, "*.pdf"))
    
    for pdf_path in pdf_files:
        filename = os.path.basename(pdf_path)
        try:
            reader = PdfReader(pdf_path)
            pages = []
            for i, page in enumerate(reader.pages):
                text = page.extract_text()
                if text:
                    # Clean up basic whitespace while keeping structural newlines
                    text = " ".join(text.split())
                    pages.append({
                        "page_num": i + 1,  # 1-indexed
                        "text": text
                    })
            
            if pages:
                documents.append({
                    "filename": filename,
                    "pages": pages
                })
        except Exception as e:
            print(f"Error reading {filename}: {e}")
            
    return documents
