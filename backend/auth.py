import hmac
import os
import re
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import jwt
from .database import get_db
from .models import User
from .password_utils import password_hasher as password_hash
from .rate_limit import rate_limit

router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

APP_ENV = os.getenv(
    "APP_ENV",
    "production" if os.getenv("RENDER") else "development",
).strip().lower()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "").strip()
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

DEMO_MODE = os.getenv("DEMO_MODE", "false").strip().lower() in ("1", "true", "yes")
DEMO_EMAIL_DOMAIN = os.getenv("DEMO_EMAIL_DOMAIN", "demo.resumeai.dev").strip().lower()
RECRUITER_ACCESS_CODE = os.getenv("RECRUITER_ACCESS_CODE", "").strip()

if APP_ENV == "production" and len(JWT_SECRET_KEY) < 32:
    raise RuntimeError(
        "Production startup aborted: JWT_SECRET_KEY must be configured with at least 32 characters."
    )

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def is_demo_email(email: str | None) -> bool:
    if not email:
        return False
    return email.strip().lower().endswith(f"@{DEMO_EMAIL_DOMAIN}")


def is_demo_user(user: User | None) -> bool:
    return bool(user and is_demo_email(user.email))


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)
    role: str = Field(min_length=1, max_length=20)
    recruiter_access_code: str | None = Field(default=None, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=1, max_length=128)


def create_access_token(user: User) -> str:
    if not JWT_SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY is not configured")

    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }

    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


@router.get("/demo-config")
def get_demo_config():
    """Publicly exposes non-sensitive portfolio demo capabilities without leaking credentials."""
    return {
        "demo_mode": DEMO_MODE,
        "recruiter_registration_restricted": DEMO_MODE,
        "recruiter_access_code_required": bool(DEMO_MODE and RECRUITER_ACCESS_CODE),
        "recruiter_signup_disabled": bool(DEMO_MODE and not RECRUITER_ACCESS_CODE),
    }


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(rate_limit(max_requests=10, window_seconds=60, scope="auth_register"))],
)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    role = request.role.strip().lower()
    email = str(request.email).strip().lower()

    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address")

    if role not in ("applicant", "recruiter"):
        raise HTTPException(
            status_code=400,
            detail="Role must be applicant or recruiter",
        )

    if DEMO_MODE:
        # Prevent public visitors from registering under the reserved fictional demo pool domain
        if is_demo_email(email):
            raise HTTPException(
                status_code=403,
                detail="This email domain is reserved for pre-seeded demo accounts.",
            )

        if role == "recruiter":
            if RECRUITER_ACCESS_CODE:
                supplied = (request.recruiter_access_code or "").strip()
                if not supplied or not hmac.compare_digest(supplied, RECRUITER_ACCESS_CODE):
                    raise HTTPException(
                        status_code=403,
                        detail="A valid recruiter access code is required to register as a recruiter in demo mode.",
                    )
            else:
                raise HTTPException(
                    status_code=403,
                    detail="Public recruiter self-registration is disabled in portfolio demo mode. Please use the demo recruiter account or an applicant account.",
                )

    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        full_name=request.full_name.strip(),
        email=email,
        password_hash=password_hash.hash(request.password),
        role=role,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Registration successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_read_only_demo": is_read_only_demo_account(user),
        },
    }


@router.post(
    "/login",
    dependencies=[Depends(rate_limit(max_requests=15, window_seconds=60, scope="auth_login"))],
)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.scalar(
        select(User).where(
            User.email == form_data.username.strip().lower()
        )
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    verified, upgraded_hash = password_hash.verify_and_update(
        form_data.password, user.password_hash
    )

    if not verified:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # If the password verified against a legacy hash format, seamlessly upgrade it to Argon2
    if upgraded_hash:
        user.password_hash = upgraded_hash
        db.commit()

    token = create_access_token(user)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "is_read_only_demo": is_read_only_demo_account(user),
        },
    }


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    if not JWT_SECRET_KEY:
        raise HTTPException(status_code=500, detail="JWT is not configured")

    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )
        user_id = int(payload["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.get(User, user_id)

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "is_read_only_demo": is_read_only_demo_account(current_user),
        "company_name": current_user.company_name,
        "job_title": current_user.job_title,
        "contact_email": current_user.contact_email,
        "contact_phone": current_user.contact_phone,
        "show_contact_email": current_user.show_contact_email,
        "show_contact_phone": current_user.show_contact_phone,
    }


def is_read_only_demo_account(user: User | None) -> bool:
    return bool(DEMO_MODE and is_demo_user(user))


def require_writable_user(current_user: User = Depends(get_current_user)) -> User:
    if is_read_only_demo_account(current_user):
        raise HTTPException(
            status_code=403,
            detail="This shared portfolio demo account is read-only. Persistent changes are disabled to protect shared demo data.",
        )
    return current_user


class ProfileUpdateRequest(BaseModel):
    company_name: str | None = Field(default=None, max_length=150)
    job_title: str | None = Field(default=None, max_length=100)
    contact_email: str | None = Field(default=None, max_length=255)
    contact_phone: str | None = Field(default=None, max_length=50)
    show_contact_email: bool | None = None
    show_contact_phone: bool | None = None


@router.put("/profile")
def update_profile(
    request: ProfileUpdateRequest,
    current_user: User = Depends(require_writable_user),
    db: Session = Depends(get_db),
):
    if request.company_name is not None:
        current_user.company_name = request.company_name.strip() if request.company_name else None
    if request.job_title is not None:
        current_user.job_title = request.job_title.strip() if request.job_title else None
    if request.contact_email is not None:
        current_user.contact_email = request.contact_email.strip() if request.contact_email else None
    if request.contact_phone is not None:
        current_user.contact_phone = request.contact_phone.strip() if request.contact_phone else None
    if request.show_contact_email is not None:
        current_user.show_contact_email = request.show_contact_email
    if request.show_contact_phone is not None:
        current_user.show_contact_phone = request.show_contact_phone

    db.commit()
    db.refresh(current_user)
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "role": current_user.role,
            "company_name": current_user.company_name,
            "job_title": current_user.job_title,
            "contact_email": current_user.contact_email,
            "contact_phone": current_user.contact_phone,
            "show_contact_email": current_user.show_contact_email,
            "show_contact_phone": current_user.show_contact_phone,
        },
    }


def require_role(required_role: str):
    def role_checker(
        current_user: User = Depends(get_current_user)
    ):
        if current_user.role != required_role:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to access this resource",
            )

        return current_user

    return role_checker


def require_writable_role(required_role: str):
    def writable_role_checker(
        current_user: User = Depends(require_role(required_role)),
    ):
        return require_writable_user(current_user)

    return writable_role_checker


# Reusable authorization dependencies
require_applicant = require_role("applicant")
require_recruiter = require_role("recruiter")
require_writable_applicant = require_writable_role("applicant")
require_writable_recruiter = require_writable_role("recruiter")
