import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AppProvider, AppContext } from "./context/AppContext";
import { useContext } from "react";
import Home from "./pages/Home";
import ChatScreen from "./components/ChatScreen";
import VoiceAssistant from "./pages/VoiceAssistant";
import DocumentChecker from "./pages/DocumentChecker";
import Eligibility from "./pages/Eligibility";
import SchemeCompare from "./pages/SchemeCompare";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import LanguageToggle from "./components/LanguageToggle";
import ContrastToggle from "./components/ContrastToggle";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

function Header() {
  const { t } = useContext(AppContext);
  return (
    <header className="app-header">
      <Link to="/" className="header-title" aria-label="Home">
        {t("app_title")}
      </Link>
      <div className="header-toggles">
        <Link to="/dashboard" className="dashboard-link">📊</Link>
        <ContrastToggle />
        <LanguageToggle />
      </div>
    </header>
  );
}

function AppContent() {
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<ChatScreen />} />
          <Route path="/voice" element={<VoiceAssistant />} />
          <Route path="/documents" element={<DocumentChecker />} />
          <Route path="/eligibility" element={<Eligibility />} />
          <Route path="/compare" element={<SchemeCompare />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  );
}
