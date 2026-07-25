import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import EligibilityGuidedFlow from "../components/eligibility/EligibilityGuidedFlow";
import EligibilityResults from "../components/eligibility/EligibilityResults";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function Eligibility() {
  const { t } = useContext(AppContext);

  // Guided-flow state
  const [profile, setProfile] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(9);
  const [history, setHistory] = useState([]); // [{field, value}] for back support
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Results state
  const [results, setResults] = useState(null); // null = not yet fetched
  const [compareList, setCompareList] = useState([]);

  // Fetch the next question on mount and whenever profile changes
  useEffect(() => {
    fetchNextQuestion(profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchNextQuestion(currentProfile) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/eligibility/guided`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: currentProfile }),
      });
      const data = await res.json();
      if (data.complete) {
        await fetchRecommendations(currentProfile);
      } else {
        setCurrentQuestion(data.question);
        setQuestionNumber(data.question_number);
        setTotalQuestions(data.total_questions);
      }
    } catch {
      setError(t("error_generic"));
    } finally {
      setLoading(false);
    }
  }

  async function fetchRecommendations(finalProfile) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/eligibility/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: finalProfile }),
      });
      const data = await res.json();
      setResults(data);
      setCurrentQuestion(null);
    } catch {
      setError(t("error_generic"));
    } finally {
      setLoading(false);
    }
  }

  function handleAnswer(value) {
    const field = currentQuestion.field;
    const newProfile = { ...profile, [field]: value };
    setHistory((h) => [...h, { field, value: profile[field] ?? null }]);
    setProfile(newProfile);
    fetchNextQuestion(newProfile);
  }

  function handleBack() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    const restoredProfile = { ...profile, [prev.field]: prev.value };
    setHistory((h) => h.slice(0, -1));
    setProfile(restoredProfile);
    setResults(null);
    fetchNextQuestion(restoredProfile);
  }

  function handleCompareToggle(schemeId) {
    setCompareList((prev) =>
      prev.includes(schemeId) ? prev.filter((id) => id !== schemeId) : [...prev, schemeId]
    );
  }

  function handleRestart() {
    setProfile({});
    setResults(null);
    setHistory([]);
    setCompareList([]);
    fetchNextQuestion({});
  }

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 lg:p-8 overflow-y-auto">
      {results ? (
        <EligibilityResults
          results={results}
          compareList={compareList}
          onCompareToggle={handleCompareToggle}
          onRestart={handleRestart}
        />
      ) : (
        <EligibilityGuidedFlow
          profile={profile}
          currentQuestion={currentQuestion}
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          history={history}
          loading={loading}
          error={error}
          onAnswer={handleAnswer}
          onBack={handleBack}
        />
      )}
    </div>
  );
}
