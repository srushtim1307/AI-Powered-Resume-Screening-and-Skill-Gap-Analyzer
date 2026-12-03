"""Explicit fictional demo-data seed script for a fresh cloud PostgreSQL (Neon) database.

Safety safeguards:
- Requires explicit `--confirm-seed` CLI flag.
- Refuses to run against local `resumeai_db` or `localhost`/`127.0.0.1` unless `--allow-test-db` is also provided.
- Never drops, truncates, or resets existing tables or records.
- Uses strictly fictional `@demo.resumeai.dev` accounts and synthetic demo resumes.
"""

import argparse
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

APP_DIR = Path(__file__).resolve().parent
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

from backend.database import DATABASE_URL, SessionLocal  # noqa: E402
from backend.models import (  # noqa: E402
    Analysis,
    Conversation,
    JobPosting,
    Message,
    Notification,
    RecruiterNote,
    Resume,
    ScreeningResult,
    Shortlist,
    User,
)
from backend.password_utils import password_hasher  # noqa: E402
from backend.resume_analyzer import calculate_hybrid_match_score, predict_role  # noqa: E402


DEMO_APPLICANT_PASS = os.getenv("DEMO_APPLICANT_PASSWORD", "DemoApplicant#2026")
DEMO_RECRUITER_PASS = os.getenv("DEMO_RECRUITER_PASSWORD", "DemoRecruiter#2026")

FICTIONAL_CANDIDATES = [
    {
        "full_name": "Alex Rivera",
        "email": "applicant@demo.resumeai.dev",
        "filename": "Alex_Rivera_Frontend_Demo.pdf",
        "resume_text": (
            "Alex Rivera\n"
            "Summary: Frontend & Full Stack Developer with 3+ years building accessible web applications "
            "using React.js, TypeScript, JavaScript, Tailwind CSS, HTML5, CSS3, Redux, and REST APIs. "
            "Experience integrating FastAPI and PostgreSQL backends, Jest unit testing, Git workflows, and Docker."
        ),
    },
    {
        "full_name": "Jordan Patel",
        "email": "jordan.patel@demo.resumeai.dev",
        "filename": "Jordan_Patel_Backend_Demo.pdf",
        "resume_text": (
            "Jordan Patel\n"
            "Summary: Python Backend Engineer specializing in FastAPI, Django, PostgreSQL, Redis, Docker, "
            "Kubernetes, AWS, and CI/CD pipelines. Built scalable microservices, REST APIs, and automated unit testing "
            "suites in Agile teams."
        ),
    },
    {
        "full_name": "Maya Lin",
        "email": "maya.lin@demo.resumeai.dev",
        "filename": "Maya_Lin_FullStack_Demo.pdf",
        "resume_text": (
            "Maya Lin\n"
            "Summary: Full Stack Engineer experienced in Java, Spring Boot, React, Node.js, PostgreSQL, MySQL, "
            "Microservices, and Git. Delivered cloud-hosted enterprise dashboards and RESTful APIs on AWS."
        ),
    },
    {
        "full_name": "Samira Brooks",
        "email": "samira.brooks@demo.resumeai.dev",
        "filename": "Samira_Brooks_PM_Demo.pdf",
        "resume_text": (
            "Samira Brooks\n"
            "Summary: Technical Project Manager & Business Analyst with 6 years leading Agile and Scrum software "
            "delivery teams, stakeholder alignment, SQL reporting, Tableau dashboards, risk mitigation, and system design."
        ),
    },
]

FICTIONAL_JOBS = [
    {
        "title": "Junior React Frontend Developer",
        "department": "Engineering",
        "location": "Remote · Demo",
        "employment_type": "Full-time",
        "experience_level": "1-3 years",
        "description": (
            "We are seeking a Frontend Developer proficient in React, JavaScript, TypeScript, HTML, CSS, "
            "Tailwind CSS, REST APIs, and Git to craft responsive SaaS interfaces with Jest unit testing."
        ),
        "required_skills": ["React", "JavaScript", "TypeScript", "HTML", "CSS", "REST API", "Git"],
        "preferred_skills": ["Tailwind CSS", "Redux", "Jest", "Docker"],
        "min_match_score": 60.0,
        "status": "active",
    },
    {
        "title": "Python Backend Developer",
        "department": "Engineering",
        "location": "Hybrid · Demo",
        "employment_type": "Full-time",
        "experience_level": "1-3 years",
        "description": (
            "Build high-reliability APIs and ML inference services with Python, FastAPI, PostgreSQL, SQL, "
            "REST APIs, Docker, and automated unit testing. Experience with AWS and CI/CD is a plus."
        ),
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "SQL", "REST API", "Docker"],
        "preferred_skills": ["AWS", "Redis", "CI/CD", "Unit Testing"],
        "min_match_score": 60.0,
        "status": "active",
    },
]


def _validate_target_db(allow_test_db: bool) -> None:
    parsed = urlparse(DATABASE_URL.replace("postgresql+psycopg://", "postgresql://"))
    db_name = (parsed.path or "").lstrip("/")
    host = (parsed.hostname or "").lower()

    if db_name == "resumeai_db":
        raise SystemExit(
            "ABORTED: Refusing to seed local development database 'resumeai_db'."
        )
    if host in ("localhost", "127.0.0.1", "::1") and not allow_test_db:
        raise SystemExit(
            "ABORTED: DATABASE_URL points to localhost. Use a cloud Neon URL or pass --allow-test-db for an isolated test DB."
        )


def seed_demo_data() -> None:
    db = SessionLocal()
    try:
        # 1. Create or fetch fictional demo recruiter
        recruiter = db.query(User).filter(User.email == "recruiter@demo.resumeai.dev").first()
        if not recruiter:
            recruiter = User(
                full_name="Taylor Morgan (Demo Recruiter)",
                email="recruiter@demo.resumeai.dev",
                password_hash=password_hasher.hash(DEMO_RECRUITER_PASS),
                role="recruiter",
                company_name="NovaHire Demo Labs",
                job_title="Lead Technical Recruiter",
                contact_email="recruiting@demo.resumeai.dev",
                show_contact_email=True,
                show_contact_phone=False,
            )
            db.add(recruiter)
            db.commit()
            db.refresh(recruiter)

        # 2. Create fictional demo candidates & resumes
        candidate_records: list[tuple[User, Resume]] = []
        for cand in FICTIONAL_CANDIDATES:
            user = db.query(User).filter(User.email == cand["email"]).first()
            if not user:
                user = User(
                    full_name=cand["full_name"],
                    email=cand["email"],
                    password_hash=password_hasher.hash(DEMO_APPLICANT_PASS),
                    role="applicant",
                )
                db.add(user)
                db.commit()
                db.refresh(user)

            resume = db.query(Resume).filter(Resume.user_id == user.id).first()
            if not resume:
                pred = predict_role(cand["resume_text"])
                resume = Resume(
                    user_id=user.id,
                    filename=cand["filename"],
                    extracted_text=cand["resume_text"],
                    predicted_role=pred["predicted_role"],
                )
                db.add(resume)
                db.commit()
                db.refresh(resume)

            candidate_records.append((user, resume))

        # 3. Create fictional jobs
        jobs: list[JobPosting] = []
        for job_spec in FICTIONAL_JOBS:
            job = (
                db.query(JobPosting)
                .filter(JobPosting.recruiter_id == recruiter.id, JobPosting.title == job_spec["title"])
                .first()
            )
            if not job:
                job = JobPosting(recruiter_id=recruiter.id, **job_spec)
                db.add(job)
                db.commit()
                db.refresh(job)
            jobs.append(job)

        # 4. Run initial hybrid screening & sample shortlist/conversation for primary demo applicant
        now = datetime.now(timezone.utc)
        for job in jobs:
            for user, resume in candidate_records:
                existing_sr = (
                    db.query(ScreeningResult)
                    .filter(ScreeningResult.job_id == job.id, ScreeningResult.resume_id == resume.id)
                    .first()
                )
                if not existing_sr:
                    hybrid = calculate_hybrid_match_score(
                        resume_text=resume.extracted_text,
                        job_description=job.description,
                        required_skills=job.required_skills or [],
                        preferred_skills=job.preferred_skills or [],
                    )
                    all_matched = sorted(
                        set(hybrid["matched_required_skills"] + hybrid["matched_preferred_skills"])
                    )
                    all_missing = sorted(
                        set(hybrid["missing_required_skills"] + hybrid["missing_preferred_skills"])
                    )
                    sr = ScreeningResult(
                        job_id=job.id,
                        candidate_id=user.id,
                        resume_id=resume.id,
                        match_score=hybrid["overall_score"],
                        matched_skills=all_matched,
                        missing_skills=all_missing,
                        result_json={
                            "candidate_name": user.full_name,
                            "candidate_email": user.email,
                            "filename": resume.filename,
                            "predicted_role": resume.predicted_role,
                            "skill_coverage": hybrid["required_coverage"],
                            "job_title": job.title,
                            **hybrid,
                        },
                        screened_at=now,
                    )
                    db.add(sr)
            db.commit()

        primary_applicant, primary_resume = candidate_records[0]
        primary_job = jobs[0]

        if not db.query(Analysis).filter(Analysis.user_id == primary_applicant.id).first():
            hybrid = calculate_hybrid_match_score(
                resume_text=primary_resume.extracted_text,
                job_description=primary_job.description,
                required_skills=primary_job.required_skills or [],
                preferred_skills=primary_job.preferred_skills or [],
            )
            db.add(
                Analysis(
                    user_id=primary_applicant.id,
                    resume_id=primary_resume.id,
                    analysis_type="job_match",
                    job_description=primary_job.description,
                    match_score=hybrid["overall_score"],
                    result_json={
                        "target_role": primary_job.title,
                        "filename": primary_resume.filename,
                        "matched_skills": hybrid["matched_required_skills"],
                        "missing_skills": hybrid["missing_required_skills"],
                        "skill_coverage": hybrid["required_coverage"],
                        **hybrid,
                    },
                )
            )
            db.commit()

        shortlist = (
            db.query(Shortlist)
            .filter(Shortlist.job_id == primary_job.id, Shortlist.candidate_id == primary_applicant.id)
            .first()
        )
        if not shortlist:
            shortlist = Shortlist(
                job_id=primary_job.id,
                candidate_id=primary_applicant.id,
                recruiter_id=recruiter.id,
                status="Interview Ready",
            )
            db.add(shortlist)
            db.commit()
            db.refresh(shortlist)

            db.add(
                RecruiterNote(
                    shortlist_id=shortlist.id,
                    recruiter_id=recruiter.id,
                    text="Strong React and TypeScript match; ready for technical interview.",
                )
            )
            db.add(
                Notification(
                    user_id=primary_applicant.id,
                    type="shortlist",
                    title=f"Shortlisted for {primary_job.title}",
                    message=f"You have been shortlisted for '{primary_job.title}' at NovaHire Demo Labs.",
                    link="/applicant/applications",
                    is_read=False,
                )
            )
            db.commit()

        conv = (
            db.query(Conversation)
            .filter(
                Conversation.job_id == primary_job.id,
                Conversation.recruiter_id == recruiter.id,
                Conversation.candidate_id == primary_applicant.id,
            )
            .first()
        )
        if not conv:
            conv = Conversation(
                job_id=primary_job.id,
                recruiter_id=recruiter.id,
                candidate_id=primary_applicant.id,
            )
            db.add(conv)
            db.commit()
            db.refresh(conv)
            db.add(
                Message(
                    conversation_id=conv.id,
                    sender_id=recruiter.id,
                    content="Hi Alex! Your frontend profile stood out during screening. Would you like to schedule a quick intro chat?",
                    created_at=now,
                )
            )
            db.commit()

        print("Demo seed completed successfully (fictional @demo.resumeai.dev data only).")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Seed fictional demo data into ResumeAI DB.")
    parser.add_argument("--confirm-seed", action="store_true", help="Required safety confirmation.")
    parser.add_argument("--allow-test-db", action="store_true", help="Allow seeding an isolated local test database (never resumeai_db).")
    args = parser.parse_args()

    if not args.confirm_seed:
        raise SystemExit("Pass --confirm-seed to execute seeding.")

    _validate_target_db(args.allow_test_db)
    seed_demo_data()
