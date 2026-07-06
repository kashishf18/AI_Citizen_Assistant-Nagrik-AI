-- Add method column to kb_documents to track OCR/extraction method
ALTER TABLE kb_documents ADD COLUMN IF NOT EXISTS method text;
