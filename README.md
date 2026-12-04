# ResumeAI — AI-Powered Resume Screening & Skill Gap Analyzer

ResumeAI is a full-stack web application for resume role prediction, hybrid job matching, skill-gap analysis, and recruiter-candidate screening workflows.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, `pdfjs-dist`, `mammoth` (browser-side PDF/DOCX text extraction)
- **Backend:** FastAPI, SQLAlchemy, Alembic, `PyJWT` (`backend/jwt.py`), Argon2 (`pwdlib`)
- **Database:** PostgreSQL (Neon-compatible SSL support)
- **ML & NLP:** `scikit-learn` (`TfidfVectorizer` + `LinearSVC`), custom skill extractor & hybrid matcher (`backend/resume_analyzer.py`)

## Project Structure

- `src/` — React + Vite frontend
- `backend/` — FastAPI backend, Alembic migrations, auth, rate limiting, and demo seeding
- `models/` — ML model directory (`role_classifier_portfolio.joblib` is the privacy-safe synthetic portfolio classifier tracked for public deployment; `role_classifier.joblib` and all other `*.joblib` files remain ignored by Git)
- `train_portfolio_model.py` — Standalone privacy-safe synthetic dataset generator and portfolio model trainer
- `docs/PORTFOLIO_MODEL_EVALUATION.md` — Synthetic portfolio model metrics (explicitly separate from original college evaluation)

## Model Artifact Privacy & Portfolio Model Separation

> **Important:** The original academic artifact `models/role_classifier.joblib` is **excluded** from public distribution because its `TfidfVectorizer` vocabulary was fitted on unconsented academic resumes and retained identifying/contact token fragments.

For public cloud deployment, ResumeAI uses a **separate privacy-safe portfolio classifier** (`models/role_classifier_portfolio.joblib`) generated via `train_portfolio_model.py`:
- **Zero Original Data:** Trained strictly on programmatically synthesized technical resume text across all 11 supported role categories (`Business Analyst`, `Frontend Developer`, `Full Stack Developer`, `Hadoop Developer`, `Java Developer`, `PHP Developer`, `Project Manager`, `QA / Test Engineer`, `Scrum Master`, `Software Developer`, `Technical Program Manager`) with zero original dataset files, zero real personal information, and zero direct target-label title headers.
- **Separate Evaluation & Real-World Limitation:** Holdout metrics on unseen synthetic template families (`docs/PORTFOLIO_MODEL_EVALUATION.md` and `models/portfolio_model_metrics.json`) are completely separate from the original college project evaluation. The deployed classifier uses synthetic training data exclusively, and **synthetic evaluation scores do not establish real-world accuracy** on unformatted or diverse real-world resumes.
- **Strict Production Enforcement:** When `APP_ENV=production`, `RENDER` is set, or `DEMO_MODE=true`, `backend/resume_analyzer.py` exclusively loads `models/role_classifier_portfolio.joblib`, rejects `original` or arbitrary `ROLE_MODEL_PATH` overrides, and fails startup if the portfolio model is missing without falling back to `role_classifier.joblib`. Local non-demo development preserves `models/role_classifier.joblib` by default when present.

## Environment Configuration

### Backend (`backend/.env.example`)
Copy `backend/.env.example` to `.env` at the repository root (`resumeai/.env`) for local development:
- `DATABASE_URL` — PostgreSQL connection string (`postgresql://...` or `postgresql+psycopg://...`)
- `JWT_SECRET_KEY` — Strong random JWT signing key (at least 32 characters in production)
- `ALLOWED_ORIGINS` — Comma-separated allowed frontend origins
- `DEMO_MODE` — Set `true` on public deployments to isolate demo/fictional records and enforce read-only protection on shared `@demo.resumeai.dev` demo accounts; keep `false` for unrestricted local development
- `RECRUITER_ACCESS_CODE` — Required invite code for registering new recruiter accounts
- `ROLE_MODEL_VARIANT` — Optional (`auto` | `original` | `portfolio`; production enforces `portfolio`)
- `ROLE_MODEL_PATH` — Optional local `.joblib` override for non-production development only

### Frontend (`.env.example`)
Copy `.env.example` to `.env` at the repository root (`resumeai/.env`) for local development:
- `VITE_API_URL` — FastAPI backend base URL (defaults to `http://127.0.0.1:8000` in local development)

## Local Setup

### 1. Backend (run from `resumeai/` root)
```bash
python -m venv .venv
# Activate virtual environment, then:
pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn backend.main:app --reload --port 8000
```

To build the privacy-safe synthetic portfolio classifier locally:
```bash
python train_portfolio_model.py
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
