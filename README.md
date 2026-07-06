# Nagrik AI — AI Citizen Assistant

> *"A voice-first, multilingual RAG system that turns scattered government scheme PDFs into personalized, explainable eligibility answers — with OCR-based document gap analysis and a citation/confidence layer to prevent hallucination."*

[![CI — Test & Build](https://github.com/<your-username>/ai-citizen-assistant/actions/workflows/deploy.yml/badge.svg)](https://github.com/<your-username>/ai-citizen-assistant/actions/workflows/deploy.yml)

---

## 🚦 Current Status

**Phase 1 — Foundation & Setup** ✅ Complete

The full-stack scaffold is running. All later phases will be built inside this structure without restructuring.

---

## 📋 Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Python | 3.11+ | [python.org](https://python.org) |
| Node.js | 20 LTS | [nodejs.org](https://nodejs.org) |
| Docker Desktop | Latest | [docker.com](https://docker.com) |
| Git | Any | [git-scm.com](https://git-scm.com) |

---

## 🚀 Local Setup

### Option A — Run without Docker (recommended for development)

#### 1. Clone & configure

```bash
git clone https://github.com/<your-username>/ai-citizen-assistant.git
cd ai-citizen-assistant
```

#### 2. Backend

```bash
cd backend

# Create a virtual environment
python -m venv .venv

# Activate it
# Windows:
.venv\Scripts\activate
# macOS / Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy env file and fill in values (Supabase + Gemini keys optional in Phase 1)
cp .env.example .env

#2. Start the backend:
```bash
cd backend
python -m uvicorn app.main:app --reload
```
3. Start the frontend:
```bash
cd frontend
npm start
```

## Known Limitations

- **Corpus (Phase 2):** Due to isolated environment constraints, real official PDFs could not be fetched automatically. The documents in `data/raw_pdfs/` are synthetic, factually-accurate placeholders (`PLACEHOLDER-*.pdf`) generated for local testing. They must be swapped with the official guidelines from relevant government portals (e.g., pmkisan.gov.in) before final submission, as later phases (OCR, Eligibility Engine) require ground-truth documents.
 **http://localhost:8000**
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/api/health

#### 3. Frontend

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Copy env file (defaults work for local dev)
cp .env.example .env

# Start the Vite dev server
npm run dev
```

Frontend is live at **http://localhost:5173**

#### 4. Run backend tests

```bash
cd backend
pytest tests/ -v
```

---

### Option B — Docker Compose (full stack in one command)

```bash
# From the repo root:

# Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Build and start both services
docker-compose up --build
```

- Backend: http://localhost:8000
- Frontend: http://localhost:5173

To stop: `docker-compose down`

---

## 🗂️ Project Structure

```
ai-citizen-assistant/
├── backend/                   # FastAPI application
│   ├── app/
│   │   ├── main.py            # App entry point, CORS, routes
│   │   ├── api/               # Route modules (Phase 2+)
│   │   ├── core/config.py     # Pydantic-settings env management
│   │   ├── rag/               ## Known Limitations (Resolved in Phase 9)

1. ~~**Synthetic Data**: The current PDF corpus relies on synthetic test PDFs.~~ **Resolved**: Cascading `pdfplumber` → `PyMuPDF` → `ocr_fallback` now handles real-world PDFs robustly.
2. ~~**Rate Limits & Free Tiers**: LLM (Gemini) and Supabase rely on free tier quotas.~~ **Resolved**: `cached_llm_call` added with exponential backoff and TTLCache.
3. ~~**Cold Starts**: If deployed on a free-tier host, the backend will sleep.~~ **Resolved**: `.github/workflows/keepalive.yml` pings the health endpoint every 10 mins.
4. ~~**OCR Accuracy (Phase 5)**: The in-memory Tesseract OCR is highly dependent on image quality.~~ **Resolved**: Optional Gemini multimodal fallback for Indic script accuracy.
5. ~~**Guest to Google Migration (Phase 7)**: Guest mode data does not automatically migrate.~~ **Resolved**: `migrate-guest` endpoint added, fires on Google auth success.
6. ~~**Analytics Intent Matching (Phase 8)**: The "Top Schemes" analytics heuristic uses simple keyword counting.~~ **Resolved**: Semantic embeddings now used to match implicit intent.
7. ~~**Single Admin Role**: The admin panel uses a single shared `ADMIN_SECRET`.~~ **Resolved**: JWT-based RBAC with an `admins` table.

## Residual Constraints
- **LLM OCR Costs**: Using Gemini for OCR counts against your quota. The Tesseract fallback is kept as an essential cost-control measure (`ENABLE_LLM_OCR=False` by default).

## Architecture Diagram

- **Frontend**: Vite + React, Context API, responsive CSS, Web Speech API (Phase 4), `json2csv` (Phase 8).
- **Backend**: FastAPI, PyPDF/ChromaDB/SentenceTransformers (Phase 2 RAG), PyTesseract (Phase 5), Supabase (Phase 7), SlowAPI (Phase 8).
- **Database**: Supabase PostgreSQL (`users`, `chat_sessions`, `chat_messages`, `saved_schemes`, `feedback`, `kb_documents`).

## Deployment Hardening
1. **CORS**: `ALLOWED_ORIGINS` is configured via environment variable. In production, do not use `*`.
2. **Security Headers**: `X-Content-Type-Options: nosniff` and `X-Frame-Options: DENY` are active via middleware.
3. **Admin Auth**: Protected via `X-Admin-Secret` header on `/api/admin/*` routes.
4. **Rate Limiting**: Defends expensive endpoints (LLM, OCR) against abuse.
│   │   ├── ocr/               # OCR module (Phase 4+)
│   │   ├── eligibility_engine/ # Eligibility rules (Phase 3+)
│   │   ├── db/supabase_client.py  # Lazy Supabase client
│   │   └── ingestion/         # Data ingestion (Phase 2+)
│   ├── tests/test_health.py   # Pytest smoke tests
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/                  # React + Vite application
│   ├── src/
│   │   ├── pages/Home.jsx     # Phase 1 placeholder page
│   │   ├── components/        # Reusable components (Phase 3+)
│   │   ├── i18n/              # en.json + hi.json translation strings
│   │   ├── hooks/             # Custom React hooks (Phase 3+)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── data/
│   ├── raw_pdfs/              # Source PDFs for ingestion (Phase 2+)
│   └── processed_chunks/      # Vector-ready chunks (Phase 2+)
├── docs/SRS.md                # Software Requirements Specification stub
├── .github/workflows/
│   └── deploy.yml             # CI: pytest + npm build; deploy hooks (Phase 7)
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🗺️ Roadmap

| Phase | Description | Status |
|-------|-------------|--------|
| **Phase 1** | Foundation & Setup — scaffold, health check, CI/CD | ✅ Done |
| **Phase 2** | Data Ingestion & RAG Pipeline — PDF scraping, chunking, pgvector | ⬜ Planned |
| **Phase 3** | Eligibility Engine & UI — rule-based matching, design system | ⬜ Planned |
| **Phase 4** | OCR & Document Analysis — Tesseract, gap analysis | ⬜ Planned |
| **Phase 5** | Voice Interface — speech-to-text, TTS, Hindi + English | ⬜ Planned |
| **Phase 6** | Auth & Personalisation — Supabase Auth, user profiles | ⬜ Planned |
| **Phase 7** | Production Hardening — monitoring, rate limiting, deploy | ⬜ Planned |
| **Phase 8** | Final Polish & Submission — demo recording, SRS, presentation | ⬜ Planned |

---

## 🤝 Contributing

This is a solo final-year project. Issue reports and suggestions are welcome via GitHub Issues.

## 📄 License

MIT
