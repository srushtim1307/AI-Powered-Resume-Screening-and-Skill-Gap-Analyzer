# ResumeAI — AI-Powered Resume Screening & Skill Gap Analyzer

ResumeAI is a full-stack web application for resume role prediction, hybrid job matching, skill-gap analysis, and recruiter-candidate screening workflows.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, `pdfjs-dist`, `mammoth` (browser-side PDF/DOCX text extraction)
- **Backend:** FastAPI, SQLAlchemy, Alembic, Python-JOSE (JWT), Passlib/Bcrypt
- **Database:** PostgreSQL (Neon-compatible SSL support)
- **ML & NLP:** `scikit-learn` (`TfidfVectorizer` + `LinearSVC`), custom skill extractor & hybrid matcher (`backend/resume_analyzer.py`)

## Project Structure

- `src/` — React + Vite frontend
- `backend/` — FastAPI backend, Alembic migrations, auth, rate limiting, and demo seeding
- `models/` — ML model directory (excluded from public GitHub distribution; see privacy notice below)

## Model Artifact Privacy Notice

> **Important:** The pre-trained artifact `models/role_classifier.joblib` is **intentionally excluded** from this public GitHub repository (`.gitignore` excludes all `*.joblib` files).

Why it is excluded from public source control:
- Inspection of the frozen `TfidfVectorizer` vocabulary showed token fragments (such as numeric/phone-like sequences, email provider tokens, and address-like bigrams) derived from the original unconsented academic training resumes.
- Source dataset provenance records do not establish public redistribution rights for derived model artifacts containing vocabulary from those resumes.

### Deployment Options for the ML Artifact
1. **Private Hosted Inference (Recommended if authorized for personal portfolio hosting):** Keep this public repository strictly for sanitized source code and documentation, and host a separate **private** deployment repository that adds the frozen `models/role_classifier.joblib` for backend inference on Render.
2. **Public / Fully Open-Source Alternative:** Train a clean replacement `role_classifier.joblib` strictly from synthetic or explicitly open-licensed (CC0 / MIT / Apache-2.0) resume text before committing or distributing any model weights publicly.

## Environment Configuration

### Backend (`backend/.env.example`)
Copy `backend/.env.example` to `backend/.env` for local development:
- `DATABASE_URL` — PostgreSQL connection string (`postgresql://...`)
- `SECRET_KEY` — Strong random JWT signing key
- `ALLOWED_ORIGINS` — Comma-separated allowed frontend origins
- `DEMO_MODE` — Set `true` on public deployments to isolate demo/fictional records and enforce read-only protection on shared `@demo.resumeai.dev` demo accounts; keep `false` for unrestricted local development
- `RECRUITER_ACCESS_CODE` — Required invite code for registering new recruiter accounts

### Frontend (`.env.example`)
Copy `.env.example` to `.env` for local development:
- `VITE_API_URL` — FastAPI backend base URL (defaults to `http://127.0.0.1:8000` in local development)

## Local Setup

### 1. Backend
```bash
cd backend
python -m venv .venv
# Activate virtual environment, then:
pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn main:app --reload --port 8000
```

To optionally seed fictional demo accounts and sample records into a test/demo database:
```bash
python seed_demo_data.py --confirm-seed
```

### 2. Frontend
```bash
npm install
npm run dev
```

## Public Portfolio Demo Safeguards (`DEMO_MODE=true`)

When `DEMO_MODE=true`:
- **Read-Only Shared Demo Accounts:** Publicly shared seeded `@demo.resumeai.dev` demo accounts can explore dashboards, jobs, candidates, match scores, shortlists, messages, notifications, and preview AI screening in memory (`POST /jobs/{job_id}/screen`), while all persistent mutations return `403`.
- **Private Visitor Accounts:** Visitors who register their own individual applicant account can run resume role prediction, save private resumes, match against demo jobs, and view skill-gap reports without affecting shared demo data or seeing other visitors' private resumes.
- **Invite-Only Recruiter Registration:** Public recruiter signup requires a valid `RECRUITER_ACCESS_CODE`.
