import ast
from datetime import datetime
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('applicant', 'recruiter')",
            name="check_user_role",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    full_name: Mapped[str] = mapped_column(
        String(100), nullable=False
    )
    email: Mapped[str] = mapped_column(
        String(255), unique=True, index=True, nullable=False
    )
    password_hash: Mapped[str] = mapped_column(
        String(255), nullable=False
    )
    role: Mapped[str] = mapped_column(
        String(20), nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Recruiter Profile & Contact Fields
    company_name: Mapped[str | None] = mapped_column(
        String(150), nullable=True
    )
    job_title: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )
    contact_email: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )
    contact_phone: Mapped[str | None] = mapped_column(
        String(50), nullable=True
    )
    show_contact_email: Mapped[bool] = mapped_column(
        Boolean, default=True, server_default="true", nullable=False
    )
    show_contact_phone: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )

    resumes = relationship("Resume", back_populates="user")
    analyses = relationship("Analysis", back_populates="user")
    job_postings = relationship("JobPosting", back_populates="recruiter")
    shortlists_as_recruiter = relationship(
        "Shortlist",
        back_populates="recruiter",
        foreign_keys="[Shortlist.recruiter_id]",
    )
    recruiter_notes = relationship("RecruiterNote", back_populates="recruiter")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    conversations_as_recruiter = relationship(
        "Conversation",
        back_populates="recruiter",
        foreign_keys="[Conversation.recruiter_id]",
    )
    conversations_as_candidate = relationship(
        "Conversation",
        back_populates="candidate",
        foreign_keys="[Conversation.candidate_id]",
    )


class Resume(Base):
    __tablename__ = "resumes"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    filename: Mapped[str] = mapped_column(
        String(255), nullable=False
    )
    extracted_text: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    predicted_role: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )
    file_path: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    user = relationship("User", back_populates="resumes")
    analyses = relationship("Analysis", back_populates="resume")
    screening_results = relationship("ScreeningResult", back_populates="resume")


class Analysis(Base):
    __tablename__ = "analyses"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    resume_id: Mapped[int] = mapped_column(
        ForeignKey("resumes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    analysis_type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    job_description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )
    match_score: Mapped[float | None] = mapped_column(
        Float, nullable=True
    )
    result_json: Mapped[dict | None] = mapped_column(
        JSON, nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    user = relationship("User", back_populates="analyses")
    resume = relationship("Resume", back_populates="analyses")


# ──────────────────────────────────────────────
# Recruiter-specific models
# ──────────────────────────────────────────────


class JobPosting(Base):
    __tablename__ = "job_postings"

    __table_args__ = (
        CheckConstraint(
            "status IN ('draft', 'active', 'closed')",
            name="check_job_status",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    recruiter_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(200), nullable=False
    )
    description: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    location: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )
    employment_type: Mapped[str | None] = mapped_column(
        String(50), nullable=True
    )
    experience_level: Mapped[str | None] = mapped_column(
        String(50), nullable=True
    )
    department: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )
    required_skills: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )
    preferred_skills: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )
    min_match_score: Mapped[float | None] = mapped_column(
        Float, default=0.0
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="draft"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    recruiter = relationship("User", back_populates="job_postings")
    screening_results = relationship(
        "ScreeningResult", back_populates="job", cascade="all, delete-orphan"
    )
    shortlists = relationship(
        "Shortlist", back_populates="job", cascade="all, delete-orphan"
    )
    conversations = relationship(
        "Conversation", back_populates="job", cascade="all, delete-orphan"
    )


class ScreeningResult(Base):
    __tablename__ = "screening_results"

    __table_args__ = (
        UniqueConstraint(
            "job_id",
            "resume_id",
            name="uq_screening_job_resume",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    job_id: Mapped[int] = mapped_column(
        ForeignKey("job_postings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    resume_id: Mapped[int] = mapped_column(
        ForeignKey("resumes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    match_score: Mapped[float] = mapped_column(
        Float, nullable=False
    )
    matched_skills: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )
    missing_skills: Mapped[list | None] = mapped_column(
        JSON, nullable=True
    )
    result_json: Mapped[dict | None] = mapped_column(
        JSON, nullable=True
    )
    screened_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    job = relationship("JobPosting", back_populates="screening_results")
    candidate = relationship("User")
    resume = relationship("Resume", back_populates="screening_results")


class Shortlist(Base):
    __tablename__ = "shortlists"

    __table_args__ = (
        UniqueConstraint(
            "job_id",
            "candidate_id",
            name="uq_shortlist_job_candidate",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    job_id: Mapped[int] = mapped_column(
        ForeignKey("job_postings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recruiter_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="Shortlisted"
    )
    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    job = relationship("JobPosting", back_populates="shortlists")
    candidate = relationship("User", foreign_keys=[candidate_id])
    recruiter = relationship(
        "User",
        foreign_keys=[recruiter_id],
        back_populates="shortlists_as_recruiter",
    )
    notes = relationship(
        "RecruiterNote", back_populates="shortlist", cascade="all, delete-orphan"
    )


class RecruiterNote(Base):
    __tablename__ = "recruiter_notes"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    shortlist_id: Mapped[int] = mapped_column(
        ForeignKey("shortlists.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recruiter_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    text: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    shortlist = relationship("Shortlist", back_populates="notes")
    recruiter = relationship("User", back_populates="recruiter_notes")


# ──────────────────────────────────────────────
# Messaging & Notification Models
# ──────────────────────────────────────────────


class Conversation(Base):
    __tablename__ = "conversations"

    __table_args__ = (
        UniqueConstraint(
            "job_id",
            "recruiter_id",
            "candidate_id",
            name="uq_conversation_job_recruiter_candidate",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    job_id: Mapped[int] = mapped_column(
        ForeignKey("job_postings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    recruiter_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    candidate_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    job = relationship("JobPosting", back_populates="conversations")
    recruiter = relationship("User", foreign_keys=[recruiter_id], back_populates="conversations_as_recruiter")
    candidate = relationship("User", foreign_keys=[candidate_id], back_populates="conversations_as_candidate")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan", order_by="Message.created_at.asc()")


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    conversation_id: Mapped[int] = mapped_column(
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    sender_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    content: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    read_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    conversation = relationship("Conversation", back_populates="messages")
    sender = relationship("User")


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )
    title: Mapped[str] = mapped_column(
        String(200), nullable=False
    )
    message: Mapped[str] = mapped_column(
        Text, nullable=False
    )
    link: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )
    is_read: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    user = relationship("User", back_populates="notifications")
