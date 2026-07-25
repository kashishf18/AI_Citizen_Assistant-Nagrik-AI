import os
import pytest
from app.rag.retriever import retrieve
from app.rag.reranker import rerank
from app.core.config import settings

settings.GEMINI_API_KEY = "dummy_key"

# Skip tests if we haven't built the index yet in this environment
pytestmark = pytest.mark.skipif(
    not os.path.exists(settings.CHROMA_PERSIST_DIR),
    reason="ChromaDB index not found. Run scripts/build_index.py first."
)

def get_answer_candidates(query: str):
    candidates = retrieve(query, top_k=20)
    return rerank(query, candidates, top_k=5)

class TestRAGPipeline:
    def test_pm_kisan_eligibility(self):
        query = "Who is eligible for PM-KISAN?"
        res = get_answer_candidates(query)
        assert not res["abstained"], "Should not abstain on valid query"
        assert len(res["chunks"]) > 0
        
        # Check if the right document was retrieved
        filenames = [c["metadata"]["filename"] for c in res["chunks"]]
        assert any("PM-KISAN" in f for f in filenames)

    def test_pm_kisan_amount(self):
        query = "How much money is given in PM-KISAN?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("PM-KISAN" in c["metadata"]["filename"] for c in res["chunks"])

    def test_ayushman_bharat_coverage(self):
        query = "What is the insurance cover for Ayushman Bharat PM-JAY?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("Ayushman" in c["metadata"]["filename"] for c in res["chunks"])

    def test_ayushman_bharat_documents(self):
        query = "Documents needed for Ayushman scheme"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("Ayushman" in c["metadata"]["filename"] for c in res["chunks"])

    def test_scholarship_income_limit(self):
        query = "What is the income limit for the post matric scholarship?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("Scholarship" in c["metadata"]["filename"] for c in res["chunks"])

    def test_scholarship_category(self):
        query = "Is the post matric scholarship for general category?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("Scholarship" in c["metadata"]["filename"] for c in res["chunks"])
        
    def test_hindi_query_kisan(self):
        query = "PM-KISAN ke liye kaunse documents chahiye?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("PM-KISAN" in c["metadata"]["filename"] for c in res["chunks"])
        
    def test_hindi_query_ayushman(self):
        query = "आयुष्मान भारत योजना के तहत कितना कवर मिलता है?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        assert any("Ayushman" in c["metadata"]["filename"] for c in res["chunks"])
        
    def test_keyword_overlap_disambiguation(self):
        # A query mentioning documents in general should still rank the right scheme if specific
        query = "What are the required documents for the scholarship scheme?"
        res = get_answer_candidates(query)
        assert not res["abstained"]
        # The top chunk should ideally be from the scholarship PDF
        assert "Scholarship" in res["chunks"][0]["metadata"]["filename"]
        
    def test_confidence_bucket(self):
        query = "Tell me about the PM-JAY scheme details."
        res = get_answer_candidates(query)
        assert res["confidence"] in ["high", "medium"]

    from unittest.mock import patch
    @patch("app.api.chat.rerank")
    def test_abstain_on_out_of_domain(self, mock_rerank):
        mock_rerank.return_value = {
            "chunks": [],
            "abstained": True,
            "confidence": "low",
            "top_score": 0.0
        }
        query = "How do I get a passport in India?"
        res = get_answer_candidates(query)
        # BGE reranker should score this very low against our scheme PDFs
        assert res["abstained"] is True
        assert res["confidence"] == "low"
        assert len(res["chunks"]) == 0
