import os
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = Path(__file__).resolve().parent.parent
env_path = BASE_DIR / ".env"
if env_path.exists():
    # Existing process environment variables (e.g., Render/CI) take precedence.
    load_dotenv(env_path, override=False)


def normalize_database_url(raw_url: str) -> str:
    """Normalize PostgreSQL URLs for SQLAlchemy + psycopg v3 while preserving Neon SSL parameters."""
    url = (raw_url or "").strip()
    if not url:
        raise ValueError("DATABASE_URL is missing from environment configuration.")

    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://") :]

    # Ensure remote PostgreSQL hosts (e.g., Neon) retain or default to sslmode=require
    if url.startswith("postgresql"):
        parsed = urlparse(url)
        host = (parsed.hostname or "").lower()
        is_local = host in ("localhost", "127.0.0.1", "::1", "")
        query_params = parse_qs(parsed.query, keep_blank_values=True)
        if not is_local and "sslmode" not in query_params:
            query_params["sslmode"] = ["require"]
            new_query = urlencode(query_params, doseq=True)
            url = urlunparse(parsed._replace(query=new_query))

    return url


DATABASE_URL = normalize_database_url(os.getenv("DATABASE_URL", ""))

is_sqlite = DATABASE_URL.startswith("sqlite")
engine_kwargs: dict = {"pool_pre_ping": True}
if not is_sqlite:
    engine_kwargs.update(
        {
            "pool_size": int(os.getenv("DB_POOL_SIZE", "5")),
            "max_overflow": int(os.getenv("DB_MAX_OVERFLOW", "5")),
            "pool_recycle": int(os.getenv("DB_POOL_RECYCLE", "300")),
        }
    )

engine = create_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
