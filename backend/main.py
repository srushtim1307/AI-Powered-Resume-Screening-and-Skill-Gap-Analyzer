import ast
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pandas as pd
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy import func, text
from sqlalchemy.orm import Session

from .resume_analyzer import (
    MODEL_VARIANT,
    role_model,
    predict_role,
    calculate_match_score,
    calculate_hybrid_match_score,
    extract_skills,
    analyze_skill_gap,
)
from .auth import (
    router as auth_router,
    require_applicant,
    require_recruiter,
    require_writable_user,
    require_writable_applicant,
    require_writable_recruiter,
    get_current_user,
    APP_ENV,
    DEMO_MODE,
    DEMO_EMAIL_DOMAIN,
    is_demo_user,
    is_read_only_demo_account,
)
from .auth import User
from .database import get_db
from .rate_limit import rate_limit
from .models import (
    Resume,
    Analysis,
    JobPosting,
    ScreeningResult,
    Shortlist,
    RecruiterNote,
    Conversation,
    Message,
    Notification,
)

app = FastAPI(title="ResumeAI API", version="1.0.0")

app.include_router(auth_router)

MAX_REQUEST_BODY_BYTES = int(os.getenv("MAX_REQUEST_BODY_BYTES", str(512 * 1024)))


@app.middleware("http")
async def enforce_request_size_limit(request: Request, call_next):
    content_length = request.headers.get("content-length")
    if content_length:
        try:
            if int(content_length) > MAX_REQUEST_BODY_BYTES:
                return JSONResponse(
                    status_code=413,
                    content={"detail": "Request payload exceeds maximum allowed size."},
                )
        except ValueError:
            return JSONResponse(
                status_code=400,
                content={"detail": "Invalid Content-Length header."},
            )
    body = await request.body()
    if len(body) > MAX_REQUEST_BODY_BYTES:
        return JSONResponse(
            status_code=413,
            content={"detail": "Request payload exceeds maximum allowed size."},
        )
    return await call_next(request)


def _get_allowed_origins() -> list[str]:
    raw_origins = os.getenv("ALLOWED_ORIGINS", "")
    origins = [
        origin.strip().rstrip("/")
        for origin in raw_origins.split(",")
        if origin.strip() and origin.strip() != "*"
    ]
    if APP_ENV != "production":
        for dev_origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
            if dev_origin not in origins:
                origins.append(dev_origin)
    return origins


app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATASET_PATH = PROJECT_ROOT / "job_skill_set.csv"

# Optional dataset: needed for the skill-gap endpoint.
job_df = None
if DATASET_PATH.exists():
    job_df = pd.read_csv(DATASET_PATH)


class ResumeRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)


class MatchRequest(BaseModel):
    resume_id: int
    resume_text: str | None = Field(default=None, max_length=50000)
    job_description: str = Field(min_length=1, max_length=20000)
    target_role: str | None = Field(default=None, max_length=100)


class SkillGapRequest(BaseModel):
    resume_text: str = Field(min_length=1, max_length=50000)
    required_skills: list[str] = Field(default_factory=list, max_length=100)


class SaveResumeRequest(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    resume_text: str = Field(min_length=30, max_length=50000)
    predicted_role: str = Field(min_length=1, max_length=100)


class JobCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=20000)
    location: str | None = Field(default=None, max_length=100)
    employment_type: str | None = Field(default=None, max_length=50)
    experience_level: str | None = Field(default=None, max_length=50)
    department: str | None = Field(default=None, max_length=100)
    required_skills: list[str] = Field(default_factory=list, max_length=100)
    preferred_skills: list[str] = Field(default_factory=list, max_length=100)
    min_match_score: float | None = 0.0
    status: str = Field(default="draft", max_length=20)


class JobUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, min_length=1, max_length=20000)
    location: str | None = Field(default=None, max_length=100)
    employment_type: str | None = Field(default=None, max_length=50)
    experience_level: str | None = Field(default=None, max_length=50)
    department: str | None = Field(default=None, max_length=100)
    required_skills: list[str] | None = Field(default=None, max_length=100)
    preferred_skills: list[str] | None = Field(default=None, max_length=100)
    min_match_score: float | None = None
    status: str | None = Field(default=None, max_length=20)


def serialize_job(job: JobPosting) -> dict:
    return {
        "id": job.id,
        "recruiter_id": job.recruiter_id,
        "title": job.title,
        "description": job.description,
        "location": job.location,
        "employment_type": job.employment_type,
        "experience_level": job.experience_level,
        "department": job.department,
        "required_skills": job.required_skills or [],
        "preferred_skills": job.preferred_skills or [],
        "min_match_score": job.min_match_score if job.min_match_score is not None else 0.0,
        "status": job.status,
        "created_at": job.created_at.isoformat() if job.created_at else None,
        "candidate_count": len(job.screening_results) if job.screening_results else 0,
        "shortlisted_count": len(job.shortlists) if job.shortlists else 0,
    }


class ShortlistCreateRequest(BaseModel):
    status: str = Field(default="Shortlisted")


class ShortlistUpdateRequest(BaseModel):
    status: str = Field(min_length=1)


class NoteCreateRequest(BaseModel):
    text: str = Field(min_length=1)


def serialize_screening_result(res: ScreeningResult, db: Session | None = None) -> dict:
    is_shortlisted = False
    shortlist_id = None
    shortlist_status = None
    if db:
        shortlist_entry = (
            db.query(Shortlist)
            .filter(
                Shortlist.job_id == res.job_id,
                Shortlist.candidate_id == res.candidate_id,
            )
            .first()
        )
        if shortlist_entry:
            is_shortlisted = True
            shortlist_id = shortlist_entry.id
            shortlist_status = shortlist_entry.status

    rj = res.result_json or {}
    return {
        "id": res.id,
        "job_id": res.job_id,
        "candidate_id": res.candidate_id,
        "candidate_name": res.candidate.full_name if res.candidate else (rj.get("candidate_name") or "Unknown Candidate"),
        "candidate_email": res.candidate.email if res.candidate else (rj.get("candidate_email") or ""),
        "resume_id": res.resume_id,
        "filename": res.resume.filename if res.resume else (rj.get("filename") or "Resume Document"),
        "predicted_role": (res.resume.predicted_role if res.resume else None) or (rj.get("predicted_role") or "Candidate"),
        "match_score": res.match_score,
        "matched_skills": res.matched_skills or [],
        "missing_skills": res.missing_skills or [],
        "skill_coverage": rj.get("skill_coverage", 0.0),
        "screened_at": res.screened_at.isoformat() if res.screened_at else None,
        "resume_text": res.resume.extracted_text if res.resume else None,
        "job_title": res.job.title if res.job else (rj.get("job_title") or ""),
        "is_shortlisted": is_shortlisted,
        "shortlist_id": shortlist_id,
        "shortlist_status": shortlist_status,
        # Transparent hybrid score breakdown metrics
        "tfidf_score": rj.get("tfidf_score", res.match_score),
        "required_coverage": rj.get("required_coverage", rj.get("skill_coverage", 0.0)),
        "preferred_coverage": rj.get("preferred_coverage", 0.0),
        "matched_required_skills": rj.get("matched_required_skills", res.matched_skills or []),
        "missing_required_skills": rj.get("missing_required_skills", res.missing_skills or []),
        "matched_preferred_skills": rj.get("matched_preferred_skills", []),
        "missing_preferred_skills": rj.get("missing_preferred_skills", []),
        "match_label": rj.get("match_label", "Strong Match" if res.match_score >= 75 else ("Moderate Match" if res.match_score >= 50 else "Low Match")),
        "scoring_version": rj.get("scoring_version", "v1_tfidf"),
        "disclaimer": rj.get("disclaimer"),
        "weights": rj.get("weights"),
        "is_inferred": rj.get("is_inferred", False),
    }


def serialize_conversation(conv: Conversation, current_user_id: int, db: Session) -> dict:
    unread_count = (
        db.query(func.count(Message.id))
        .filter(
            Message.conversation_id == conv.id,
            Message.sender_id != current_user_id,
            Message.read_at.is_(None),
        )
        .scalar()
        or 0
    )

    last_msg = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.desc())
        .first()
    )

    other_user = conv.candidate if current_user_id == conv.recruiter_id else conv.recruiter

    return {
        "id": conv.id,
        "job_id": conv.job_id,
        "job_title": conv.job.title if conv.job else "Job Position",
        "recruiter_id": conv.recruiter_id,
        "recruiter_name": conv.recruiter.full_name if conv.recruiter else "Recruiter",
        "recruiter_company": conv.recruiter.company_name if conv.recruiter else None,
        "candidate_id": conv.candidate_id,
        "candidate_name": conv.candidate.full_name if conv.candidate else "Candidate",
        "candidate_email": conv.candidate.email if conv.candidate else "",
        "other_user_name": other_user.full_name if other_user else "User",
        "other_user_role": other_user.role if other_user else "",
        "unread_count": unread_count,
        "last_message": {
            "content": last_msg.content,
            "created_at": last_msg.created_at.isoformat() if last_msg.created_at else None,
            "sender_id": last_msg.sender_id,
        } if last_msg else None,
        "created_at": conv.created_at.isoformat() if conv.created_at else None,
        "updated_at": conv.updated_at.isoformat() if conv.updated_at else None,
    }


def serialize_message(msg: Message, current_user_id: int) -> dict:
    return {
        "id": msg.id,
        "conversation_id": msg.conversation_id,
        "sender_id": msg.sender_id,
        "sender_name": msg.sender.full_name if msg.sender else ("You" if msg.sender_id == current_user_id else "User"),
        "sender_role": msg.sender.role if msg.sender else "",
        "is_mine": msg.sender_id == current_user_id,
        "content": msg.content,
        "created_at": msg.created_at.isoformat() if msg.created_at else None,
        "read_at": msg.read_at.isoformat() if msg.read_at else None,
    }


def serialize_note(note: RecruiterNote) -> dict:
    return {
        "id": note.id,
        "shortlist_id": note.shortlist_id,
        "recruiter_id": note.recruiter_id,
        "author_name": note.recruiter.full_name if note.recruiter else "Recruiter",
        "text": note.text,
        "created_at": note.created_at.isoformat() if note.created_at else None,
    }


def serialize_shortlist(shortlist: Shortlist, db: Session) -> dict:
    screening = (
        db.query(ScreeningResult)
        .filter(
            ScreeningResult.job_id == shortlist.job_id,
            ScreeningResult.candidate_id == shortlist.candidate_id,
        )
        .order_by(ScreeningResult.match_score.desc())
        .first()
    )

    notes = (
        db.query(RecruiterNote)
        .filter(RecruiterNote.shortlist_id == shortlist.id)
        .order_by(RecruiterNote.created_at.desc())
        .all()
    )

    return {
        "id": shortlist.id,
        "job_id": shortlist.job_id,
        "job_title": shortlist.job.title if shortlist.job else "Target Job",
        "candidate_id": shortlist.candidate_id,
        "candidate_name": shortlist.candidate.full_name if shortlist.candidate else "Candidate",
        "candidate_email": shortlist.candidate.email if shortlist.candidate else "",
        "status": shortlist.status,
        "added_at": shortlist.added_at.isoformat() if shortlist.added_at else None,
        "match_score": screening.match_score if screening else None,
        "matched_skills": screening.matched_skills if screening else [],
        "missing_skills": screening.missing_skills if screening else [],
        "predicted_role": screening.resume.predicted_role if (screening and screening.resume) else "Candidate",
        "filename": screening.resume.filename if (screening and screening.resume) else "Resume Document",
        "screening_id": screening.id if screening else None,
        "notes": [serialize_note(n) for n in notes],
        "notes_count": len(notes),
    }


@app.get("/")
def home():
    return {"message": "ResumeAI API is running"}


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(
            status_code=503,
            detail={"status": "unhealthy", "database": "unavailable"},
        )
    return {
        "status": "ok",
        "database": "connected",
        "model_loaded": role_model is not None,
        "model_variant": MODEL_VARIANT,
        "demo_mode": DEMO_MODE,
    }


@app.post(
    "/predict-role",
    dependencies=[Depends(rate_limit(max_requests=20, window_seconds=60, scope="ml_predict"))],
)
def role_endpoint(
    request: ResumeRequest,
    current_user: User = Depends(get_current_user),
):
    try:
        return predict_role(request.resume_text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@app.post("/resumes/save")
def save_resume(
    request: SaveResumeRequest,
    current_user: User = Depends(require_writable_applicant),
    db: Session = Depends(get_db),
):
    try:
        resume = Resume(
            user_id=current_user.id,
            filename=request.filename,
            extracted_text=request.resume_text,
            predicted_role=request.predicted_role,
        )

        db.add(resume)
        db.commit()
        db.refresh(resume)

        return {
            "message": "Resume saved successfully",
            "resume_id": resume.id,
            "filename": resume.filename,
            "predicted_role": resume.predicted_role,
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save resume.",
        )


@app.get("/resumes/my")
def get_my_resumes(
    current_user: User = Depends(require_applicant),
    db: Session = Depends(get_db),
):
    resumes = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.uploaded_at.desc())
        .all()
    )

    return [
        {
            "id": resume.id,
            "filename": resume.filename,
            "predicted_role": resume.predicted_role,
            "uploaded_at": resume.uploaded_at,
            "resume_text": resume.extracted_text,
        }
        for resume in resumes
    ]


@app.post(
    "/match-resume",
    dependencies=[Depends(rate_limit(max_requests=20, window_seconds=60, scope="ml_match"))],
)
def match_endpoint(
    request: MatchRequest,
    current_user: User = Depends(require_writable_applicant),
    db: Session = Depends(get_db),
):
    # Verify that the supplied resume belongs to current_user.id
    resume = (
        db.query(Resume)
        .filter(Resume.id == request.resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found or does not belong to the current user",
        )

    resume_text = request.resume_text or resume.extracted_text
    if not resume_text or not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Resume text cannot be empty",
        )

    try:
        hybrid = calculate_hybrid_match_score(
            resume_text=resume_text,
            job_description=request.job_description,
        )
        score = hybrid["overall_score"]
        tfidf_score = hybrid["tfidf_score"]
        matched_skills = hybrid["matched_required_skills"]
        missing_skills = hybrid["missing_required_skills"]
        skill_coverage = hybrid["required_coverage"]
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    # Format skills_data for frontend table and chips
    def format_skill_name(s: str) -> str:
        acronyms = {"aws", "gcp", "sql", "html", "css", "ci/cd", "nlp", "ai", "ml", "api", "rest api", "tdd", "oop", "ui", "ux"}
        if s.lower() in acronyms:
            return s.upper()
        return s.title()

    skills_data = [
        {"name": format_skill_name(s), "status": "Matched"}
        for s in matched_skills
    ] + [
        {"name": format_skill_name(s), "status": "Missing"}
        for s in missing_skills
    ]

    try:
        target_role = (request.target_role or "").strip() or resume.predicted_role or "Target Role"
        analysis = Analysis(
            user_id=current_user.id,
            resume_id=resume.id,
            analysis_type="job_match",
            job_description=request.job_description,
            match_score=score,
            result_json={
                "target_role": target_role,
                "filename": resume.filename,
                "matched_skills": matched_skills,
                "missing_skills": missing_skills,
                "skill_coverage": skill_coverage,
                "skills_data": skills_data,
                "overall_score": score,
                "tfidf_score": tfidf_score,
                "required_coverage": hybrid["required_coverage"],
                "preferred_coverage": hybrid["preferred_coverage"],
                "match_label": hybrid["match_label"],
                "scoring_version": hybrid["scoring_version"],
                "disclaimer": hybrid["disclaimer"],
                "weights": hybrid["weights"],
                "is_inferred": hybrid["is_inferred"],
            },
        )
        db.add(analysis)
        db.commit()
        db.refresh(analysis)

        return {
            "analysis_id": analysis.id,
            "match_score": score,
            "overall_match": score,
            "tfidf_score": tfidf_score,
            "required_coverage": hybrid["required_coverage"],
            "preferred_coverage": hybrid["preferred_coverage"],
            "match_label": hybrid["match_label"],
            "scoring_version": hybrid["scoring_version"],
            "target_role": target_role,
            "filename": resume.filename,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "skill_coverage": skill_coverage,
            "skills_data": skills_data,
            "disclaimer": hybrid["disclaimer"],
            "weights": hybrid["weights"],
            "is_inferred": hybrid["is_inferred"],
        }
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save analysis comparison",
        )


@app.get("/analyses/my")
def get_my_analyses(
    current_user: User = Depends(require_applicant),
    db: Session = Depends(get_db),
):
    analyses = (
        db.query(Analysis)
        .filter(Analysis.user_id == current_user.id)
        .order_by(Analysis.created_at.desc())
        .all()
    )

    return [
        {
            "id": a.id,
            "resume_id": a.resume_id,
            "filename": a.resume.filename if a.resume else (a.result_json.get("filename") if a.result_json else "Resume Document"),
            "analysis_type": a.analysis_type,
            "target_role": (a.result_json.get("target_role") if a.result_json else None) or (a.resume.predicted_role if a.resume else None) or "Target Role",
            "match_score": a.match_score,
            "created_at": a.created_at,
            "job_description": a.job_description,
            "result_json": a.result_json or {},
        }
        for a in analyses
    ]


@app.post(
    "/skill-gap",
    dependencies=[Depends(rate_limit(max_requests=20, window_seconds=60, scope="skill_gap"))],
)
def skill_gap_endpoint(
    request: SkillGapRequest,
    current_user: User = Depends(get_current_user),
):
    return analyze_skill_gap(
        request.resume_text,
        "",
        request.required_skills,
    )


@app.get("/applicant/shortlists")
def get_applicant_shortlists(
    current_user: User = Depends(require_applicant),
    db: Session = Depends(get_db),
):
    """
    Return all job postings where the authenticated applicant has been shortlisted by recruiters.
    """
    shortlists = (
        db.query(Shortlist)
        .filter(Shortlist.candidate_id == current_user.id)
        .order_by(Shortlist.added_at.desc())
        .all()
    )

    results = []
    for sl in shortlists:
        job = sl.job
        recruiter = sl.recruiter
        screening = (
            db.query(ScreeningResult)
            .filter(
                ScreeningResult.job_id == sl.job_id,
                ScreeningResult.candidate_id == current_user.id,
            )
            .first()
        )
        # Check for existing conversation with this recruiter for this job
        conv = (
            db.query(Conversation)
            .filter(
                Conversation.job_id == sl.job_id,
                Conversation.candidate_id == current_user.id,
                Conversation.recruiter_id == sl.recruiter_id,
            )
            .first()
        )

        results.append({
            "id": sl.id,
            "job_id": sl.job_id,
            "job_title": job.title if job else "Job Opportunity",
            "department": job.department if job else None,
            "location": job.location if job else None,
            "employment_type": job.employment_type if job else None,
            "status": sl.status,
            "added_at": sl.added_at.isoformat() if sl.added_at else None,
            "recruiter_name": recruiter.full_name if recruiter else "Hiring Recruiter",
            "company_name": (recruiter.company_name if recruiter and recruiter.company_name else None) or (job.department if job else "Hiring Organization"),
            "recruiter_job_title": recruiter.job_title if recruiter else None,
            "recruiter_email": (recruiter.contact_email or recruiter.email) if (recruiter and recruiter.show_contact_email) else None,
            "recruiter_phone": recruiter.contact_phone if (recruiter and recruiter.show_contact_phone) else None,
            "show_contact_email": bool(recruiter and recruiter.show_contact_email),
            "show_contact_phone": bool(recruiter and recruiter.show_contact_phone),
            "match_score": screening.match_score if screening else None,
            "matched_skills": screening.matched_skills if screening else [],
            "missing_skills": screening.missing_skills if screening else [],
            "has_conversation": conv is not None,
            "conversation_id": conv.id if conv else None,
        })

    return results


@app.get("/applicant/test")
def applicant_test(
    current_user: User = Depends(require_applicant),
):
    return {
        "message": "Applicant access granted",
        "user": current_user.full_name,
        "role": current_user.role,
    }


@app.get("/recruiter/test")
def recruiter_test(
    current_user: User = Depends(require_recruiter),
):
    return {
        "message": "Recruiter access granted",
        "user": current_user.full_name,
        "role": current_user.role,
    }


@app.get("/recruiter/dashboard")
def recruiter_dashboard(
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    """
    Return real dashboard metrics scoped to the authenticated recruiter.
    All counts are derived from actual database records.
    """
    # Fetch all jobs belonging to this recruiter
    jobs = (
        db.query(JobPosting)
        .filter(JobPosting.recruiter_id == current_user.id)
        .order_by(JobPosting.created_at.desc())
        .all()
    )

    job_ids = [j.id for j in jobs]

    total_jobs = len(jobs)
    active_jobs = sum(1 for j in jobs if j.status == "active")
    draft_jobs = sum(1 for j in jobs if j.status == "draft")
    closed_jobs = sum(1 for j in jobs if j.status == "closed")

    # Screening results for all recruiter jobs: calculate unique candidates
    unique_candidates_screened = 0
    total_screened_resumes = 0
    score_buckets = {"90_100": 0, "80_89": 0, "70_79": 0, "below_70": 0}

    if job_ids:
        screening_rows = (
            db.query(ScreeningResult)
            .filter(ScreeningResult.job_id.in_(job_ids))
            .all()
        )
        if DEMO_MODE:
            screening_rows = [sr for sr in screening_rows if is_demo_user(sr.candidate)]
        unique_candidates_screened = len({sr.candidate_id for sr in screening_rows})
        total_screened_resumes = len(screening_rows)
        for sr in screening_rows:
            s = sr.match_score
            if s >= 90:
                score_buckets["90_100"] += 1
            elif s >= 80:
                score_buckets["80_89"] += 1
            elif s >= 70:
                score_buckets["70_79"] += 1
            else:
                score_buckets["below_70"] += 1

    # Shortlist metrics
    total_shortlisted = 0
    interview_ready = 0
    under_review = 0

    if job_ids:
        shortlist_rows = (
            db.query(Shortlist)
            .filter(Shortlist.job_id.in_(job_ids))
            .all()
        )
        if DEMO_MODE:
            shortlist_rows = [sl for sl in shortlist_rows if is_demo_user(sl.candidate)]
        total_shortlisted = len(shortlist_rows)
        interview_ready = sum(1 for s in shortlist_rows if s.status == "Interview Ready")
        under_review = sum(1 for s in shortlist_rows if s.status == "Under Review")

    # Unread messages & notifications for this recruiter
    unread_messages = (
        db.query(func.count(Message.id))
        .join(Conversation, Message.conversation_id == Conversation.id)
        .filter(
            Conversation.recruiter_id == current_user.id,
            Message.sender_id != current_user.id,
            Message.read_at.is_(None),
        )
        .scalar()
        or 0
    )
    unread_notifications = (
        db.query(func.count(Notification.id))
        .filter(Notification.user_id == current_user.id, Notification.is_read.is_(False))
        .scalar()
        or 0
    )

    # Recent activity: derive from actual DB timestamps.
    # We surface the 10 most recent events across shortlists and screening runs,
    # ordered by their actual timestamps. No fabricated descriptions.
    recent_activity = []

    if job_ids:
        # Recent shortlist events (candidate added / status set)
        recent_shortlists = (
            db.query(Shortlist)
            .filter(Shortlist.job_id.in_(job_ids))
            .order_by(Shortlist.added_at.desc())
            .limit(5)
            .all()
        )
        for sl in recent_shortlists:
            if DEMO_MODE and not is_demo_user(sl.candidate):
                continue
            candidate_name = sl.candidate.full_name if sl.candidate else "A candidate"
            job_title = sl.job.title if sl.job else "a job"
            recent_activity.append({
                "type": "shortlist",
                "description": f"{candidate_name} was shortlisted for {job_title}.",
                "timestamp": sl.added_at.isoformat() if sl.added_at else None,
                "job_id": sl.job_id,
                "job_title": job_title,
            })

        # Recent screening events (last time each job was screened)
        recent_screenings = (
            db.query(ScreeningResult)
            .filter(ScreeningResult.job_id.in_(job_ids))
            .order_by(ScreeningResult.screened_at.desc())
            .limit(5)
            .all()
        )
        seen_jobs_in_screening = set()
        for sr in recent_screenings:
            if sr.job_id not in seen_jobs_in_screening:
                seen_jobs_in_screening.add(sr.job_id)
                job_title = sr.job.title if sr.job else "a role"
                recent_activity.append({
                    "type": "screening",
                    "description": f"AI Screening completed for '{job_title}' role.",
                    "timestamp": sr.screened_at.isoformat() if sr.screened_at else None,
                    "job_id": sr.job_id,
                    "job_title": job_title,
                })

    # Sort all activity by timestamp descending and take the 8 most recent
    recent_activity.sort(
        key=lambda x: x["timestamp"] or "",
        reverse=True,
    )
    recent_activity = recent_activity[:8]

    # Active job summary for the dashboard jobs panel (up to 5 active jobs)
    active_job_list = []
    for j in jobs:
        if j.status == "active":
            screened_count = len(j.screening_results) if j.screening_results else 0
            shortlisted_count = len(j.shortlists) if j.shortlists else 0
            active_job_list.append({
                "id": j.id,
                "title": j.title,
                "department": j.department,
                "location": j.location,
                "screened_count": screened_count,
                "shortlisted_count": shortlisted_count,
                "created_at": j.created_at.isoformat() if j.created_at else None,
            })
            if len(active_job_list) >= 5:
                break

    # Top shortlisted candidates (highest match score, Interview Ready first)
    top_candidates = []
    if job_ids:
        top_shortlists = (
            db.query(Shortlist)
            .filter(Shortlist.job_id.in_(job_ids))
            .order_by(Shortlist.added_at.desc())
            .limit(20)
            .all()
        )
        seen_candidates = set()
        for sl in top_shortlists:
            if DEMO_MODE and not is_demo_user(sl.candidate):
                continue
            if sl.candidate_id in seen_candidates:
                continue
            seen_candidates.add(sl.candidate_id)
            # Get the best screening result for this candidate across this job
            best_sr = (
                db.query(ScreeningResult)
                .filter(
                    ScreeningResult.job_id == sl.job_id,
                    ScreeningResult.candidate_id == sl.candidate_id,
                )
                .order_by(ScreeningResult.match_score.desc())
                .first()
            )
            if best_sr:
                top_candidates.append({
                    "shortlist_id": sl.id,
                    "screening_id": best_sr.id,
                    "candidate_id": sl.candidate_id,
                    "candidate_name": sl.candidate.full_name if sl.candidate else "Candidate",
                    "job_title": sl.job.title if sl.job else "Role",
                    "job_id": sl.job_id,
                    "match_score": best_sr.match_score,
                    "predicted_role": best_sr.resume.predicted_role if best_sr.resume else "Candidate",
                    "status": sl.status,
                })
            if len(top_candidates) >= 5:
                break

        # Sort by match score descending
        top_candidates.sort(key=lambda x: x["match_score"], reverse=True)

    return {
        "recruiter_name": current_user.full_name,
        "metrics": {
            "total_jobs": total_jobs,
            "active_jobs": active_jobs,
            "draft_jobs": draft_jobs,
            "closed_jobs": closed_jobs,
            "total_screened": unique_candidates_screened,
            "unique_candidates_screened": unique_candidates_screened,
            "total_screened_resumes": total_screened_resumes,
            "total_shortlisted": total_shortlisted,
            "interview_ready": interview_ready,
            "under_review": under_review,
            "unread_messages": unread_messages,
            "unread_notifications": unread_notifications,
        },
        "score_distribution": score_buckets,
        "active_jobs_list": active_job_list,
        "top_candidates": top_candidates,
        "recent_activity": recent_activity,
    }


# ──────────────────────────────────────────────
# Recruiter Job Management Endpoints
# ──────────────────────────────────────────────


@app.post("/jobs", status_code=201)
def create_job(
    request: JobCreateRequest,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    status = (request.status or "draft").strip().lower()
    if status not in ("draft", "active", "closed"):
        raise HTTPException(
            status_code=400,
            detail="Status must be one of: draft, active, closed",
        )

    min_score = request.min_match_score if request.min_match_score is not None else 0.0
    if min_score < 0.0 or min_score > 100.0:
        raise HTTPException(
            status_code=400,
            detail="Minimum match score must be between 0 and 100",
        )

    req_skills = request.required_skills or []
    if not req_skills and request.description:
        req_skills = extract_skills(request.description)

    try:
        job = JobPosting(
            recruiter_id=current_user.id,
            title=request.title.strip(),
            description=request.description.strip(),
            location=request.location.strip() if request.location else None,
            employment_type=request.employment_type.strip() if request.employment_type else None,
            experience_level=request.experience_level.strip() if request.experience_level else None,
            department=request.department.strip() if request.department else None,
            required_skills=req_skills,
            preferred_skills=request.preferred_skills or [],
            min_match_score=min_score,
            status=status,
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        return serialize_job(job)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create job posting",
        )


@app.get("/jobs/my")
def get_my_jobs(
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    jobs = (
        db.query(JobPosting)
        .filter(JobPosting.recruiter_id == current_user.id)
        .order_by(JobPosting.created_at.desc())
        .all()
    )
    return [serialize_job(j) for j in jobs]


@app.get("/jobs/{job_id}")
def get_job_by_id(
    job_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )
    return serialize_job(job)


@app.put("/jobs/{job_id}")
def update_job(
    job_id: int,
    request: JobUpdateRequest,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    if request.status is not None:
        status = request.status.strip().lower()
        if status not in ("draft", "active", "closed"):
            raise HTTPException(
                status_code=400,
                detail="Status must be one of: draft, active, closed",
            )
        job.status = status

    if request.title is not None:
        job.title = request.title.strip()
    if request.description is not None:
        job.description = request.description.strip()
    if request.location is not None:
        job.location = request.location.strip()
    if request.employment_type is not None:
        job.employment_type = request.employment_type.strip()
    if request.experience_level is not None:
        job.experience_level = request.experience_level.strip()
    if request.department is not None:
        job.department = request.department.strip()
    if request.required_skills is not None:
        skills_val = request.required_skills
        if not skills_val and (request.description or job.description):
            skills_val = extract_skills(request.description or job.description)
        job.required_skills = skills_val
    if request.preferred_skills is not None:
        job.preferred_skills = request.preferred_skills
    if request.min_match_score is not None:
        if request.min_match_score < 0.0 or request.min_match_score > 100.0:
            raise HTTPException(
                status_code=400,
                detail="Minimum match score must be between 0 and 100",
            )
        job.min_match_score = request.min_match_score

    try:
        db.commit()
        db.refresh(job)
        return serialize_job(job)
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update job posting",
        )


@app.delete("/jobs/{job_id}")
def delete_job(
    job_id: int,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    try:
        db.delete(job)
        db.commit()
        return {"message": "Job posting deleted successfully", "job_id": job_id}
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to delete job posting",
        )


# ──────────────────────────────────────────────
# Candidate Screening & Profile Endpoints
# ──────────────────────────────────────────────


@app.post(
    "/jobs/{job_id}/screen",
    dependencies=[Depends(rate_limit(max_requests=10, window_seconds=60, scope="ml_screen"))],
)
def screen_candidates_for_job(
    job_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    # 1. Verify job exists and belongs to current recruiter
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    # 2. Retrieve applicant resumes (in DEMO_MODE, restrict strictly to seeded fictional demo candidates)
    resume_query = (
        db.query(Resume)
        .join(User, Resume.user_id == User.id)
        .filter(User.role == "applicant")
    )
    if DEMO_MODE:
        resume_query = resume_query.filter(User.email.ilike(f"%@{DEMO_EMAIL_DOMAIN}"))
    applicant_resumes = resume_query.all()

    if not applicant_resumes:
        return {
            "message": "No applicant resumes available for screening",
            "job_id": job.id,
            "job_title": job.title,
            "screened_count": 0,
            "results": [],
        }

    # Combine required and preferred skills for skill analysis
    req_skills = job.required_skills or []
    pref_skills = job.preferred_skills or []
    target_skills = list(dict.fromkeys(req_skills + pref_skills))
    if not target_skills and job.description:
        target_skills = extract_skills(job.description)

    now = datetime.now(timezone.utc)
    is_preview_only = is_read_only_demo_account(current_user)
    preview_results = []

    for resume in applicant_resumes:
        text = resume.extracted_text or ""
        if not text.strip():
            continue

        # Hybrid match score calculation
        hybrid = calculate_hybrid_match_score(
            resume_text=text,
            job_description=job.description,
            required_skills=req_skills,
            preferred_skills=pref_skills,
        )
        score = hybrid["overall_score"]

        candidate = resume.user
        result_meta = {
            "candidate_name": candidate.full_name if candidate else "Applicant",
            "candidate_email": candidate.email if candidate else "",
            "filename": resume.filename,
            "predicted_role": resume.predicted_role or "Applicant",
            "skill_coverage": hybrid["required_coverage"],
            "job_title": job.title,
            "tfidf_score": hybrid["tfidf_score"],
            "required_coverage": hybrid["required_coverage"],
            "preferred_coverage": hybrid["preferred_coverage"],
            "matched_required_skills": hybrid["matched_required_skills"],
            "missing_required_skills": hybrid["missing_required_skills"],
            "matched_preferred_skills": hybrid["matched_preferred_skills"],
            "missing_preferred_skills": hybrid["missing_preferred_skills"],
            "match_label": hybrid["match_label"],
            "scoring_version": hybrid["scoring_version"],
            "weights": hybrid["weights"],
            "disclaimer": hybrid["disclaimer"],
            "is_inferred": hybrid["is_inferred"],
        }
        all_matched = sorted(set(hybrid["matched_required_skills"] + hybrid["matched_preferred_skills"]))
        all_missing = sorted(set(hybrid["missing_required_skills"] + hybrid["missing_preferred_skills"]))

        existing_result = (
            db.query(ScreeningResult)
            .filter(
                ScreeningResult.job_id == job.id,
                ScreeningResult.resume_id == resume.id,
            )
            .first()
        )

        if is_preview_only:
            shortlist_entry = (
                db.query(Shortlist)
                .filter(
                    Shortlist.job_id == job.id,
                    Shortlist.candidate_id == resume.user_id,
                )
                .first()
            )
            preview_results.append({
                "id": existing_result.id if existing_result else resume.id,
                "job_id": job.id,
                "candidate_id": resume.user_id,
                "candidate_name": result_meta["candidate_name"],
                "candidate_email": result_meta["candidate_email"],
                "resume_id": resume.id,
                "filename": resume.filename,
                "predicted_role": result_meta["predicted_role"],
                "match_score": score,
                "matched_skills": all_matched,
                "missing_skills": all_missing,
                "skill_coverage": hybrid["required_coverage"],
                "screened_at": (
                    existing_result.screened_at.isoformat()
                    if existing_result and existing_result.screened_at
                    else now.isoformat()
                ),
                "resume_text": text,
                "job_title": job.title,
                "is_shortlisted": shortlist_entry is not None,
                "shortlist_id": shortlist_entry.id if shortlist_entry else None,
                "shortlist_status": shortlist_entry.status if shortlist_entry else None,
                "tfidf_score": hybrid["tfidf_score"],
                "required_coverage": hybrid["required_coverage"],
                "preferred_coverage": hybrid["preferred_coverage"],
                "matched_required_skills": hybrid["matched_required_skills"],
                "missing_required_skills": hybrid["missing_required_skills"],
                "matched_preferred_skills": hybrid["matched_preferred_skills"],
                "missing_preferred_skills": hybrid["missing_preferred_skills"],
                "match_label": hybrid["match_label"],
                "scoring_version": hybrid["scoring_version"],
                "disclaimer": hybrid["disclaimer"],
                "weights": hybrid["weights"],
                "is_inferred": hybrid["is_inferred"],
                "is_preview": True,
            })
            continue

        if existing_result:
            existing_result.candidate_id = resume.user_id
            existing_result.match_score = score
            existing_result.matched_skills = all_matched
            existing_result.missing_skills = all_missing
            existing_result.result_json = result_meta
            existing_result.screened_at = now
        else:
            new_result = ScreeningResult(
                job_id=job.id,
                candidate_id=resume.user_id,
                resume_id=resume.id,
                match_score=score,
                matched_skills=all_matched,
                missing_skills=all_missing,
                result_json=result_meta,
                screened_at=now,
            )
            db.add(new_result)

    if is_preview_only:
        preview_results.sort(key=lambda x: x["match_score"], reverse=True)
        return {
            "message": f"Previewed AI screening for {len(preview_results)} demo candidate(s) (read-only demo mode — shared records unchanged)",
            "job_id": job.id,
            "job_title": job.title,
            "screened_count": len(preview_results),
            "is_preview": True,
            "results": preview_results,
        }

    try:
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save screening results",
        )

    # Re-query sorted by match_score descending
    saved_results = (
        db.query(ScreeningResult)
        .filter(ScreeningResult.job_id == job.id)
        .order_by(ScreeningResult.match_score.desc())
        .all()
    )

    return {
        "message": f"Successfully screened {len(saved_results)} candidate(s)",
        "job_id": job.id,
        "job_title": job.title,
        "screened_count": len(saved_results),
        "results": [serialize_screening_result(r, db) for r in saved_results],
    }


@app.get("/jobs/{job_id}/candidates")
def get_job_candidates(
    job_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    # Verify job belongs to current recruiter
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    all_results = (
        db.query(ScreeningResult)
        .filter(ScreeningResult.job_id == job.id)
        .order_by(ScreeningResult.match_score.desc(), ScreeningResult.resume_id.asc())
        .all()
    )

    # Deduplicate candidates: pick the highest scoring resume per candidate
    # Tie-breaker: lowest resume_id (deterministic due to order_by above)
    best_results_by_candidate: dict[int, ScreeningResult] = {}
    resume_count_by_candidate: dict[int, int] = {}
    other_resumes_by_candidate: dict[int, list[dict]] = {}

    for r in all_results:
        if DEMO_MODE and not is_demo_user(r.candidate):
            continue
        cid = r.candidate_id
        resume_count_by_candidate[cid] = resume_count_by_candidate.get(cid, 0) + 1
        if cid not in best_results_by_candidate:
            best_results_by_candidate[cid] = r
            other_resumes_by_candidate[cid] = []
        else:
            other_resumes_by_candidate[cid].append({
                "screening_id": r.id,
                "resume_id": r.resume_id,
                "filename": r.resume.filename if r.resume else "Resume Document",
                "match_score": r.match_score,
                "screened_at": r.screened_at.isoformat() if r.screened_at else None,
            })

    unique_candidates = sorted(
        best_results_by_candidate.values(),
        key=lambda x: x.match_score,
        reverse=True,
    )

    serialized = []
    for r in unique_candidates:
        cand_dict = serialize_screening_result(r, db)
        cand_dict["total_resumes_count"] = resume_count_by_candidate.get(r.candidate_id, 1)
        cand_dict["other_resumes"] = other_resumes_by_candidate.get(r.candidate_id, [])
        serialized.append(cand_dict)

    return {
        "job_id": job.id,
        "job_title": job.title,
        "department": job.department,
        "min_match_score": job.min_match_score or 0.0,
        "count": len(serialized),
        "total_screened_resumes": len(all_results),
        "candidates": serialized,
    }


@app.get("/candidates/{screening_id}")
def get_candidate_screening_detail(
    screening_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    # Verify candidate screening belongs to a job owned by current recruiter
    screening = (
        db.query(ScreeningResult)
        .join(JobPosting, ScreeningResult.job_id == JobPosting.id)
        .filter(
            ScreeningResult.id == screening_id,
            JobPosting.recruiter_id == current_user.id,
        )
        .first()
    )
    if not screening:
        raise HTTPException(
            status_code=404,
            detail="Candidate screening record not found or unauthorized",
        )

    if DEMO_MODE and not is_demo_user(screening.candidate):
        raise HTTPException(
            status_code=403,
            detail="Private visitor resumes cannot be accessed in public demo mode.",
        )

    return serialize_screening_result(screening, db)


# ──────────────────────────────────────────────
# Shortlist & Recruiter Notes Endpoints
# ──────────────────────────────────────────────


def create_notification(
    db: Session,
    user_id: int,
    notification_type: str,
    title: str,
    message: str,
    link: str | None = None,
) -> Notification | None:
    """
    Safely creates a persistent notification with 60-second duplicate debounce for idempotency.
    """
    now = datetime.now(timezone.utc)
    recent = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.type == notification_type,
            Notification.title == title,
            Notification.created_at >= now - timedelta(seconds=60),
        )
        .first()
    )
    if recent:
        return recent

    notif = Notification(
        user_id=user_id,
        type=notification_type,
        title=title,
        message=message,
        link=link,
        is_read=False,
    )
    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif


@app.post("/jobs/{job_id}/shortlist/{candidate_id}", status_code=201)
def shortlist_candidate(
    job_id: int,
    candidate_id: int,
    request: ShortlistCreateRequest | None = None,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    # 1. Verify job exists and belongs to current recruiter
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    # 2. Verify candidate has an actual screening result for this job
    screening = (
        db.query(ScreeningResult)
        .filter(
            ScreeningResult.job_id == job.id,
            ScreeningResult.candidate_id == candidate_id,
        )
        .first()
    )
    if not screening:
        raise HTTPException(
            status_code=400,
            detail="Candidate must be screened for this job before being shortlisted",
        )

    if DEMO_MODE and not is_demo_user(screening.candidate):
        raise HTTPException(
            status_code=403,
            detail="Only fictional demo candidates can be shortlisted in public demo mode.",
        )

    status_val = (request.status if request and request.status else "Shortlisted").strip()
    valid_statuses = ("Shortlisted", "Under Review", "Interview Ready", "Rejected")
    if status_val not in valid_statuses:
        status_val = "Shortlisted"

    # 3. Use unique constraint on (job_id, candidate_id)
    existing = (
        db.query(Shortlist)
        .filter(
            Shortlist.job_id == job.id,
            Shortlist.candidate_id == candidate_id,
        )
        .first()
    )
    if existing:
        old_status = existing.status
        existing.status = status_val
        db.commit()
        db.refresh(existing)
        if old_status != status_val:
            create_notification(
                db,
                candidate_id,
                "status_update",
                f"Application Status: {status_val}",
                f"Your application status for '{job.title}' has been updated to '{status_val}'.",
                "/applicant/applications",
            )
        return serialize_shortlist(existing, db)

    shortlist_item = Shortlist(
        job_id=job.id,
        candidate_id=candidate_id,
        recruiter_id=current_user.id,
        status=status_val,
    )
    db.add(shortlist_item)
    db.commit()
    db.refresh(shortlist_item)

    # Notify candidate about being shortlisted
    company_label = current_user.company_name or "A recruiter"
    create_notification(
        db,
        candidate_id,
        "shortlist",
        f"Shortlisted for {job.title}",
        f"Congratulations! You have been shortlisted for the '{job.title}' role by {company_label}.",
        "/applicant/applications",
    )
    return serialize_shortlist(shortlist_item, db)


@app.get("/jobs/{job_id}/shortlisted")
def get_shortlisted_candidates(
    job_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    # Verify job belongs to current recruiter
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    items = (
        db.query(Shortlist)
        .filter(Shortlist.job_id == job.id)
        .order_by(Shortlist.added_at.desc())
        .all()
    )
    if DEMO_MODE:
        items = [item for item in items if is_demo_user(item.candidate)]
    return [serialize_shortlist(item, db) for item in items]


@app.put("/shortlists/{shortlist_id}")
def update_shortlist_status(
    shortlist_id: int,
    request: ShortlistUpdateRequest,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    shortlist = (
        db.query(Shortlist)
        .join(JobPosting, Shortlist.job_id == JobPosting.id)
        .filter(
            Shortlist.id == shortlist_id,
            JobPosting.recruiter_id == current_user.id,
        )
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=404,
            detail="Shortlist record not found or unauthorized",
        )

    status_val = request.status.strip()
    valid_statuses = ("Shortlisted", "Under Review", "Interview Ready", "Rejected")
    if status_val not in valid_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Status must be one of: {', '.join(valid_statuses)}",
        )

    old_status = shortlist.status
    shortlist.status = status_val
    db.commit()
    db.refresh(shortlist)

    if old_status != status_val:
        create_notification(
            db,
            shortlist.candidate_id,
            "status_update",
            f"Application Status: {status_val}",
            f"Your application status for '{shortlist.job.title}' has been updated to '{status_val}'.",
            "/applicant/applications",
        )

    return serialize_shortlist(shortlist, db)


@app.delete("/shortlists/{shortlist_id}")
def delete_shortlist_entry(
    shortlist_id: int,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    shortlist = (
        db.query(Shortlist)
        .join(JobPosting, Shortlist.job_id == JobPosting.id)
        .filter(
            Shortlist.id == shortlist_id,
            JobPosting.recruiter_id == current_user.id,
        )
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=404,
            detail="Shortlist record not found or unauthorized",
        )

    db.delete(shortlist)
    db.commit()
    return {"message": "Candidate removed from shortlist", "shortlist_id": shortlist_id}


@app.post("/shortlists/{shortlist_id}/notes", status_code=201)
def add_shortlist_note(
    shortlist_id: int,
    request: NoteCreateRequest,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    shortlist = (
        db.query(Shortlist)
        .join(JobPosting, Shortlist.job_id == JobPosting.id)
        .filter(
            Shortlist.id == shortlist_id,
            JobPosting.recruiter_id == current_user.id,
        )
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=404,
            detail="Shortlist record not found or unauthorized",
        )

    note_text = request.text.strip()
    if not note_text:
        raise HTTPException(status_code=400, detail="Note text cannot be empty")

    note = RecruiterNote(
        shortlist_id=shortlist.id,
        recruiter_id=current_user.id,
        text=note_text,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return serialize_note(note)


@app.get("/shortlists/{shortlist_id}/notes")
def get_shortlist_notes(
    shortlist_id: int,
    current_user: User = Depends(require_recruiter),
    db: Session = Depends(get_db),
):
    shortlist = (
        db.query(Shortlist)
        .join(JobPosting, Shortlist.job_id == JobPosting.id)
        .filter(
            Shortlist.id == shortlist_id,
            JobPosting.recruiter_id == current_user.id,
        )
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=404,
            detail="Shortlist record not found or unauthorized",
        )

    notes = (
        db.query(RecruiterNote)
        .filter(RecruiterNote.shortlist_id == shortlist.id)
        .order_by(RecruiterNote.created_at.desc())
        .all()
    )
    return [serialize_note(n) for n in notes]


# ──────────────────────────────────────────────
# Messaging Endpoints
# ──────────────────────────────────────────────


class ConversationCreateRequest(BaseModel):
    job_id: int
    candidate_id: int


class MessageCreateRequest(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


@app.post("/conversations", status_code=201)
def start_or_get_conversation(
    request: ConversationCreateRequest,
    current_user: User = Depends(require_writable_recruiter),
    db: Session = Depends(get_db),
):
    # 1. Verify job exists and belongs to this recruiter
    job = (
        db.query(JobPosting)
        .filter(JobPosting.id == request.job_id, JobPosting.recruiter_id == current_user.id)
        .first()
    )
    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job posting not found or unauthorized",
        )

    # 2. Verify candidate is shortlisted for this job
    shortlist = (
        db.query(Shortlist)
        .filter(Shortlist.job_id == request.job_id, Shortlist.candidate_id == request.candidate_id)
        .first()
    )
    if not shortlist:
        raise HTTPException(
            status_code=400,
            detail="Conversations can only be initiated with shortlisted candidates for your job.",
        )

    if DEMO_MODE and not is_demo_user(shortlist.candidate):
        raise HTTPException(
            status_code=403,
            detail="Messaging private visitor accounts is disabled in public demo mode.",
        )

    # 3. Check if conversation already exists (enforces uniqueness constraint)
    existing = (
        db.query(Conversation)
        .filter(
            Conversation.job_id == request.job_id,
            Conversation.recruiter_id == current_user.id,
            Conversation.candidate_id == request.candidate_id,
        )
        .first()
    )
    if existing:
        return serialize_conversation(existing, current_user.id, db)

    conv = Conversation(
        job_id=request.job_id,
        recruiter_id=current_user.id,
        candidate_id=request.candidate_id,
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)

    return serialize_conversation(conv, current_user.id, db)


@app.get("/conversations/my")
def get_my_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role == "recruiter":
        conversations = (
            db.query(Conversation)
            .filter(Conversation.recruiter_id == current_user.id)
            .order_by(Conversation.updated_at.desc())
            .all()
        )
    else:
        conversations = (
            db.query(Conversation)
            .filter(Conversation.candidate_id == current_user.id)
            .order_by(Conversation.updated_at.desc())
            .all()
        )

    return [serialize_conversation(c, current_user.id, db) for c in conversations]


@app.get("/conversations/{conversation_id}/messages")
def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = db.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Authorize membership
    if current_user.id not in (conv.recruiter_id, conv.candidate_id):
        raise HTTPException(
            status_code=403,
            detail="You are not a participant in this conversation",
        )

    # Mark incoming unread messages as read (skip for read-only shared demo accounts)
    if not is_read_only_demo_account(current_user):
        now = datetime.now(timezone.utc)
        unread_messages = (
            db.query(Message)
            .filter(
                Message.conversation_id == conv.id,
                Message.sender_id != current_user.id,
                Message.read_at.is_(None),
            )
            .all()
        )
        for m in unread_messages:
            m.read_at = now
        if unread_messages:
            db.commit()

    messages = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.asc())
        .all()
    )

    return {
        "conversation": serialize_conversation(conv, current_user.id, db),
        "messages": [serialize_message(m, current_user.id) for m in messages],
    }


@app.post("/conversations/{conversation_id}/messages", status_code=201)
def send_message(
    conversation_id: int,
    request: MessageCreateRequest,
    current_user: User = Depends(require_writable_user),
    db: Session = Depends(get_db),
):
    conv = db.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user.id not in (conv.recruiter_id, conv.candidate_id):
        raise HTTPException(
            status_code=403,
            detail="You are not a participant in this conversation",
        )

    content = request.content.strip()
    if not content:
        raise HTTPException(status_code=400, detail="Message content cannot be empty")

    now = datetime.now(timezone.utc)
    msg = Message(
        conversation_id=conv.id,
        sender_id=current_user.id,
        content=content,
        created_at=now,
    )
    db.add(msg)
    conv.updated_at = now
    db.commit()
    db.refresh(msg)

    # Send notification to the other party
    recipient_id = conv.candidate_id if current_user.id == conv.recruiter_id else conv.recruiter_id
    recipient_link = "/applicant/messages" if recipient_id == conv.candidate_id else "/recruiter/messages"
    job_title = conv.job.title if conv.job else "job"
    create_notification(
        db,
        recipient_id,
        "new_message",
        f"New message from {current_user.full_name}",
        f"{current_user.full_name} sent a message regarding '{job_title}'.",
        recipient_link,
    )

    return serialize_message(msg, current_user.id)


@app.put("/conversations/{conversation_id}/read")
def mark_conversation_read(
    conversation_id: int,
    current_user: User = Depends(require_writable_user),
    db: Session = Depends(get_db),
):
    conv = db.get(Conversation, conversation_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if current_user.id not in (conv.recruiter_id, conv.candidate_id):
        raise HTTPException(status_code=403, detail="You are not a participant in this conversation")

    now = datetime.now(timezone.utc)
    updated = (
        db.query(Message)
        .filter(
            Message.conversation_id == conv.id,
            Message.sender_id != current_user.id,
            Message.read_at.is_(None),
        )
        .update({"read_at": now}, synchronize_session=False)
    )
    db.commit()
    return {"message": "Messages marked as read", "count": updated}


# ──────────────────────────────────────────────
# Notifications Endpoints
# ──────────────────────────────────────────────


@app.get("/notifications/my")
def get_my_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notifs = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )
    unread_count = (
        db.query(func.count(Notification.id))
        .filter(Notification.user_id == current_user.id, Notification.is_read.is_(False))
        .scalar()
        or 0
    )
    return {
        "unread_count": unread_count,
        "notifications": [
            {
                "id": n.id,
                "type": n.type,
                "title": n.title,
                "message": n.message,
                "link": n.link,
                "is_read": n.is_read,
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in notifs
        ],
    }


@app.put("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(require_writable_user),
    db: Session = Depends(get_db),
):
    notif = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == current_user.id)
        .first()
    )
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"message": "Notification marked as read", "id": notification_id}


@app.put("/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(require_writable_user),
    db: Session = Depends(get_db),
):
    updated = (
        db.query(Notification)
        .filter(
            Notification.user_id == current_user.id,
            Notification.is_read.is_(False),
        )
        .update({"is_read": True}, synchronize_session=False)
    )
    db.commit()
    return {"message": "All notifications marked as read", "count": updated}
