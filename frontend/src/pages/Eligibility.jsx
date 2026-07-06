import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import ProgressDots from "../components/ProgressDots";
import ChoiceButtons from "../components/ChoiceButtons";
import SchemeResultCard from "../components/SchemeResultCard";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Maps boolean questions to Yes/No option labels (resolved via i18n in component)
const BOOLEAN_OPTIONS = (t) => [
  { value: true, label: t("yes") },
  { value: false, label: t("no") },
];

export default function Eligibility() {
  const { t, language } = useContext(AppContext);

  // Guided-flow state
  const [profile, setProfile] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(9);
  const [history, setHistory] = useState([]); // [{field, value}] for back support
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Results state
  const [results, setResults] = useState(null);  // null = not yet fetched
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
        setInputValue("");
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

  // --- Render: results ---
  if (results) {
    return (
      <div className="eligibility-screen">
        {/* Disclaimer */}
        <div className="disclaimer-banner" role="alert">
          <span className="disclaimer-icon">ℹ️</span>
          <p>{t("eligibility_disclaimer")}</p>
        </div>

        <h1 className="eligibility-title">{t("results_title")}</h1>

        {results.recommendations.length === 0 && (
          <p className="no-results-text">{t("no_eligible_schemes")}</p>
        )}

        {results.recommendations.map((scheme) => (
          <SchemeResultCard
            key={scheme.id}
            scheme={scheme}
            compareList={compareList}
            onCompareToggle={handleCompareToggle}
          />
        ))}

        {/* Not-eligible schemes — transparent, not silently hidden */}
        {results.not_eligible?.length > 0 && (
          <details className="not-eligible-section">
            <summary className="not-eligible-summary">
              {t("not_eligible_label")} ({results.not_eligible.length})
            </summary>
            <ul className="not-eligible-list">
              {results.not_eligible.map((s) => (
                <li key={s.id} className="not-eligible-item">
                  <strong>{s.name}</strong>
                  <ul>
                    {s.reasons.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </details>
        )}

        <button className="btn-secondary restart-btn" onClick={() => {
          setProfile({});
          setResults(null);
          setHistory([]);
          setCompareList([]);
          fetchNextQuestion({});
        }} style={{ minHeight: 48 }}>
          🔄 {t("restart")}
        </button>
      </div>
    );
  }

  // --- Render: guided questions ---
  return (
    <div className="eligibility-screen">
      <h1 className="eligibility-title">{t("eligibility_title")}</h1>

      {currentQuestion && (
        <ProgressDots current={questionNumber} total={totalQuestions} />
      )}

      {loading && !currentQuestion && (
        <p className="typing-indicator">{t("processing")}</p>
      )}

      {error && <p className="error-banner">{error}</p>}

      {currentQuestion && !loading && (
        <div className="question-container">
          <p className="question-text">{t(currentQuestion.prompt_key)}</p>

          {currentQuestion.type === "boolean" && (
            <ChoiceButtons
              options={BOOLEAN_OPTIONS(t)}
              onSelect={handleAnswer}
              selected={profile[currentQuestion.field]}
            />
          )}

          {currentQuestion.type === "choice" && (
            <ChoiceButtons
              options={(currentQuestion.options || []).map((v) => ({
                value: v,
                label: t(`occ_${v}`) !== `occ_${v}` ? t(`occ_${v}`) : v.replace(/_/g, " "),
              }))}
              onSelect={handleAnswer}
              selected={profile[currentQuestion.field]}
            />
          )}

          {(currentQuestion.type === "text" || currentQuestion.type === "number") && (
            <div className="text-input-group">
              <input
                type={currentQuestion.type === "number" ? "number" : "text"}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t("type_answer")}
                style={{ minHeight: 48 }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && inputValue.trim()) {
                    handleAnswer(
                      currentQuestion.type === "number"
                        ? Number(inputValue)
                        : inputValue.trim()
                    );
                  }
                }}
              />
              <button
                className="btn-primary"
                onClick={() =>
                  handleAnswer(
                    currentQuestion.type === "number"
                      ? Number(inputValue)
                      : inputValue.trim()
                  )
                }
                disabled={!inputValue.trim()}
                style={{ minHeight: 48 }}
              >
                {t("next")}
              </button>
            </div>
          )}

          {history.length > 0 && (
            <button
              className="back-btn"
              onClick={handleBack}
              style={{ minHeight: 48 }}
            >
              ← {t("back")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
