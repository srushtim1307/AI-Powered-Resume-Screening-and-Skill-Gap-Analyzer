import os
import re
import ast
import joblib
from pathlib import Path
from dotenv import load_dotenv
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Project root: resumeai/
PROJECT_ROOT = Path(__file__).resolve().parent.parent
_env_path = PROJECT_ROOT / ".env"
if _env_path.exists():
    # Ensure resumeai/.env loads even when resume_analyzer is imported before database.py;
    # existing process environment variables (e.g., Render/CI) always take precedence.
    load_dotenv(_env_path, override=False)

ORIGINAL_MODEL_PATH = (PROJECT_ROOT / "models" / "role_classifier.joblib").resolve()
PORTFOLIO_MODEL_PATH = (PROJECT_ROOT / "models" / "role_classifier_portfolio.joblib").resolve()


def resolve_role_model_spec() -> tuple[Path, str]:
    """Resolve the role classifier artifact path and logical variant safely.

    - In production / Render / DEMO_MODE=true:
      Exclusively loads models/role_classifier_portfolio.joblib, rejects any override
      pointing to the original or an arbitrary model path, and fails fast if missing
      without falling back to the original model.
    - In local non-demo development:
      Defaults to models/role_classifier.joblib when present (or portfolio if missing),
      while allowing explicit ROLE_MODEL_VARIANT ('auto' | 'original' | 'portfolio')
      or ROLE_MODEL_PATH overrides.
    """
    app_env = os.getenv(
        "APP_ENV",
        "production" if os.getenv("RENDER") else "development",
    ).strip().lower()
    demo_mode = os.getenv("DEMO_MODE", "false").strip().lower() in ("1", "true", "yes")
    variant_req = os.getenv("ROLE_MODEL_VARIANT", "auto").strip().lower()
    custom_path_env = os.getenv("ROLE_MODEL_PATH", "").strip()
    is_prod_or_public = app_env == "production" or bool(os.getenv("RENDER")) or demo_mode

    if is_prod_or_public:
        if custom_path_env:
            override_path = Path(custom_path_env)
            if not override_path.is_absolute():
                override_path = PROJECT_ROOT / override_path
            if override_path.resolve() != PORTFOLIO_MODEL_PATH:
                raise RuntimeError(
                    "Production startup aborted: custom or original ROLE_MODEL_PATH overrides are prohibited; "
                    "only the synthetic portfolio model may be used."
                )
        if variant_req not in ("auto", "portfolio"):
            raise RuntimeError(
                f"Production startup aborted: ROLE_MODEL_VARIANT='{variant_req}' is prohibited in production; "
                "only the synthetic portfolio model is permitted."
            )
        if not PORTFOLIO_MODEL_PATH.is_file():
            raise RuntimeError(
                f"Production startup aborted: synthetic portfolio model missing at models/{PORTFOLIO_MODEL_PATH.name}. "
                "Fallback to the original model is disabled."
            )
        return PORTFOLIO_MODEL_PATH, "portfolio_synthetic"

    if custom_path_env:
        custom_path = Path(custom_path_env)
        if not custom_path.is_absolute():
            custom_path = PROJECT_ROOT / custom_path
        resolved_custom = custom_path.resolve()
        if resolved_custom.suffix.lower() != ".joblib" or not resolved_custom.is_file():
            raise RuntimeError(f"Configured ROLE_MODEL_PATH is invalid or missing: {custom_path_env}")
        if resolved_custom == PORTFOLIO_MODEL_PATH:
            return resolved_custom, "portfolio_synthetic"
        if resolved_custom == ORIGINAL_MODEL_PATH:
            return resolved_custom, "original"
        return resolved_custom, "custom_local"

    if variant_req == "original":
        if not ORIGINAL_MODEL_PATH.is_file():
            raise RuntimeError(f"Original model not found at models/{ORIGINAL_MODEL_PATH.name}.")
        return ORIGINAL_MODEL_PATH, "original"

    if variant_req == "portfolio":
        if not PORTFOLIO_MODEL_PATH.is_file():
            raise RuntimeError(f"Synthetic portfolio model not found at models/{PORTFOLIO_MODEL_PATH.name}.")
        return PORTFOLIO_MODEL_PATH, "portfolio_synthetic"

    if variant_req != "auto":
        raise RuntimeError(f"Invalid ROLE_MODEL_VARIANT='{variant_req}'. Must be 'auto', 'original', or 'portfolio'.")

    if ORIGINAL_MODEL_PATH.is_file():
        return ORIGINAL_MODEL_PATH, "original"
    if PORTFOLIO_MODEL_PATH.is_file():
        return PORTFOLIO_MODEL_PATH, "portfolio_synthetic"
    raise RuntimeError("No role classifier model artifact found in models/.")


MODEL_PATH, MODEL_VARIANT = resolve_role_model_spec()
role_model = joblib.load(MODEL_PATH)

# Comprehensive catalog of canonical technical, data, cloud, devops, and software skills
COMMON_SKILLS = [
    # Programming Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "c", "ruby", "php",
    "go", "rust", "swift", "kotlin", "scala", "r", "sql", "html", "css",
    "bash", "shell", "powershell",
    # Frontend & Mobile Frameworks
    "react", "react native", "angular", "vue", "next.js", "redux", "tailwind css",
    "bootstrap", "flutter", "jquery", "responsive design",
    # Backend Frameworks & Runtimes
    "node.js", "express", "django", "flask", "fastapi", "spring boot",
    "spring", "asp.net", ".net", "rails", "laravel",
    # Databases & Caching
    "postgresql", "mysql", "sqlite", "mongodb", "redis", "oracle", "dynamodb",
    "cassandra", "elasticsearch", "firebase",
    # Cloud & DevOps
    "aws", "azure", "google cloud", "docker", "kubernetes", "ci/cd", "git",
    "github", "gitlab", "jenkins", "terraform", "ansible", "linux", "nginx", "apache",
    # Data Science, AI & ML
    "machine learning", "deep learning", "nlp", "computer vision", "data science",
    "pytorch", "tensorflow", "keras", "scikit-learn", "pandas", "numpy", "spark",
    "hadoop", "tableau", "power bi",
    # Software Engineering, Quality & Architecture
    "rest api", "graphql", "microservices", "agile", "scrum", "system design",
    "unit testing", "tdd", "object-oriented programming", "jest", "figma"
]

# Canonical synonym dictionary: maps aliases and common variations to canonical lowercase tokens
SKILL_SYNONYMS = {
    # React variations
    "react.js": "react",
    "reactjs": "react",
    "react": "react",
    # Node variations
    "node.js": "node.js",
    "nodejs": "node.js",
    "node": "node.js",
    # Vue variations
    "vue.js": "vue",
    "vuejs": "vue",
    "vue": "vue",
    # Next.js variations
    "next.js": "next.js",
    "nextjs": "next.js",
    # API variations
    "rest api": "rest api",
    "rest apis": "rest api",
    "restful api": "rest api",
    "restful apis": "rest api",
    "rest": "rest api",
    # Language variations
    "golang": "go",
    "go": "go",
    "js": "javascript",
    "javascript": "javascript",
    "ts": "typescript",
    "typescript": "typescript",
    # CSS variations
    "tailwind": "tailwind css",
    "tailwindcss": "tailwind css",
    "tailwind css": "tailwind css",
    "html5": "html",
    "html": "html",
    "css3": "css",
    "css": "css",
    # Database variations
    "postgres": "postgresql",
    "postgresql": "postgresql",
    # AI / ML variations
    "natural language processing": "nlp",
    "nlp": "nlp",
    "machine learning": "machine learning",
    "ml": "machine learning",
    "artificial intelligence": "ai",
    "ai": "ai",
    # Architecture / Dev practices
    "oop": "object-oriented programming",
    "object oriented programming": "object-oriented programming",
    "object-oriented programming": "object-oriented programming",
    "tdd": "tdd",
    "test driven development": "tdd",
    "test-driven development": "tdd",
    "ci/cd": "ci/cd",
    "cicd": "ci/cd",
    "continuous integration": "ci/cd",
    "responsive design": "responsive design",
    "responsive web design": "responsive design",
    "unit testing": "unit testing",
    # Cloud variations
    "k8s": "kubernetes",
    "kubernetes": "kubernetes",
    "amazon web services": "aws",
    "aws": "aws",
    "gcp": "google cloud",
    "google cloud platform": "google cloud",
    "google cloud": "google cloud",
    "microsoft azure": "azure",
    "azure": "azure",
}


def normalize_skill(skill_str: str) -> str:
    """Normalize a skill string to its canonical lowercase form using the synonym map."""
    cleaned = str(skill_str).strip().lower()
    return SKILL_SYNONYMS.get(cleaned, cleaned)


def predict_role(resume_text: str) -> dict:
    """Predict role using the frozen ML classifier model."""
    text = str(resume_text).strip()
    if not text:
        raise ValueError("Resume text cannot be empty.")

    prediction = role_model.predict([text])[0]
    result = {
        "predicted_role": str(prediction)
    }

    if hasattr(role_model, "predict_proba"):
        probabilities = role_model.predict_proba([text])[0]
        result["confidence"] = round(float(max(probabilities)) * 100, 2)

    return result


def calculate_match_score(resume_text: str, job_description: str) -> float:
    """Calculate raw TF-IDF cosine similarity between resume and job description (0-100)."""
    if not str(resume_text).strip() or not str(job_description).strip():
        raise ValueError("Resume text and job description are required.")

    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2)
    )

    matrix = vectorizer.fit_transform([
        str(resume_text),
        str(job_description)
    ])

    score = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
    return round(float(score) * 100, 2)


def extract_skills(text: str, skills: list[str] | None = None) -> list[str]:
    """
    Extract skills from text case-insensitively using word boundary patterns.
    If skills list is not provided or empty, uses COMMON_SKILLS.
    Returns normalized, deduplicated list of canonical skill names.
    """
    if not text or not str(text).strip():
        return []

    target_skills = skills if skills and len(skills) > 0 else COMMON_SKILLS
    text_lower = " " + str(text).lower() + " "
    found = set()

    for raw_skill in target_skills:
        s_norm = str(raw_skill).strip().lower()
        if not s_norm:
            continue

        escaped = re.escape(s_norm)
        pattern = r"(?<![a-zA-Z0-9_#+])" + escaped + r"(?![a-zA-Z0-9_#+])"
        if re.search(pattern, text_lower):
            canonical = normalize_skill(s_norm)
            found.add(canonical)

    return sorted(found)


def analyze_skill_gap(
    resume_text: str,
    job_description: str,
    required_skills: list[str] | None = None
) -> dict:
    """
    Analyze matched and missing skills between resume and job requirements.
    Normalizes synonyms and returns deduplicated matched and missing lists.
    """
    req_list = [
        normalize_skill(s)
        for s in (required_skills or [])
        if str(s).strip()
    ]

    is_inferred = False
    if not req_list and job_description and str(job_description).strip():
        req_list = extract_skills(job_description)
        is_inferred = True

    required = sorted(set(req_list))
    matched = sorted(set(extract_skills(resume_text, required)))
    missing = sorted(set(required) - set(matched))

    coverage = (
        round(len(matched) / len(required) * 100, 2)
        if required else 0.0
    )

    return {
        "matched_skills": matched,
        "missing_skills": missing,
        "skill_coverage": coverage,
        "is_inferred": is_inferred,
    }


def calculate_hybrid_match_score(
    resume_text: str,
    job_description: str,
    required_skills: list[str] | None = None,
    preferred_skills: list[str] | None = None,
    weights: dict | None = None,
) -> dict:
    """
    Multi-faceted candidate match score combining:
    - Text similarity (TF-IDF cosine similarity, 0-100)
    - Structured required skill coverage (0-100)
    - Structured preferred skill coverage (0-100)

    Configurable default weights:
    - 40% TF-IDF Text Similarity
    - 45% Required Skill Coverage
    - 15% Preferred Skill Coverage

    Handles edge cases (missing required, missing preferred, empty lists) cleanly
    without division-by-zero errors.
    """
    # 1. Compute raw TF-IDF similarity
    try:
        tfidf_score = calculate_match_score(resume_text, job_description)
    except Exception:
        tfidf_score = 0.0

    # 2. Normalize and deduplicate structured skills
    norm_required = sorted({
        normalize_skill(s)
        for s in (required_skills or [])
        if str(s).strip()
    })

    norm_preferred = sorted({
        normalize_skill(s)
        for s in (preferred_skills or [])
        if str(s).strip()
    })
    # Remove any preferred skills that are already required
    norm_preferred = sorted(set(norm_preferred) - set(norm_required))

    is_inferred = False
    # If no structured skills provided at all, infer provisional skills from description
    if not norm_required and not norm_preferred and job_description and str(job_description).strip():
        inferred = extract_skills(job_description)
        if inferred:
            norm_required = inferred
            is_inferred = True

    # 3. Extract matched skills against candidate resume
    matched_req = sorted(set(extract_skills(resume_text, norm_required))) if norm_required else []
    missing_req = sorted(set(norm_required) - set(matched_req)) if norm_required else []

    matched_pref = sorted(set(extract_skills(resume_text, norm_preferred))) if norm_preferred else []
    missing_pref = sorted(set(norm_preferred) - set(matched_pref)) if norm_preferred else []

    # 4. Calculate coverages
    req_coverage = round(len(matched_req) / len(norm_required) * 100, 2) if norm_required else 0.0
    pref_coverage = round(len(matched_pref) / len(norm_preferred) * 100, 2) if norm_preferred else 0.0

    # 5. Dynamic Weight Adjustment for edge cases
    # Default baseline weights
    w_tfidf = 0.40
    w_req = 0.45
    w_pref = 0.15

    if weights:
        w_tfidf = weights.get("tfidf", w_tfidf)
        w_req = weights.get("required", w_req)
        w_pref = weights.get("preferred", w_pref)

    if norm_required and norm_preferred:
        # Both required and preferred exist: standard 40 / 45 / 15
        pass
    elif norm_required and not norm_preferred:
        # Only required skills exist: rebalance preferred weight into required
        w_req = w_req + w_pref
        w_pref = 0.0
    elif not norm_required and norm_preferred:
        # Only preferred skills exist
        w_pref = w_req + w_pref
        w_req = 0.0
    else:
        # Neither required nor preferred exist
        w_tfidf = 1.0
        w_req = 0.0
        w_pref = 0.0

    # 6. Overall Hybrid Match Calculation
    overall = round(
        (w_tfidf * tfidf_score) + (w_req * req_coverage) + (w_pref * pref_coverage),
        2
    )
    overall = max(0.0, min(100.0, overall))

    # 7. Match Quality Label
    if overall >= 75.0:
        match_label = "Strong Match"
    elif overall >= 50.0:
        match_label = "Moderate Match"
    else:
        match_label = "Low Match"

    return {
        "overall_score": overall,
        "match_label": match_label,
        "tfidf_score": tfidf_score,
        "required_coverage": req_coverage,
        "preferred_coverage": pref_coverage,
        "matched_required_skills": matched_req,
        "missing_required_skills": missing_req,
        "matched_preferred_skills": matched_pref,
        "missing_preferred_skills": missing_pref,
        "total_required": len(norm_required),
        "total_preferred": len(norm_preferred),
        "is_inferred": is_inferred,
        "scoring_version": "v2_hybrid",
        "weights": {
            "tfidf": round(w_tfidf, 2),
            "required": round(w_req, 2),
            "preferred": round(w_pref, 2),
        },
        "disclaimer": "Hybrid match score is an algorithmic ranking aid based on keyword and text overlap; it is not a validated measure of candidate suitability or hiring probability."
    }
