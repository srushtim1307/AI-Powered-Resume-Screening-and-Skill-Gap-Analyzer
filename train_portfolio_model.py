"""Privacy-safe synthetic resume generator and portfolio ML trainer.

Strict isolation guarantees:
- Reads NO files from Data/, Resumes/, local/cloud DBs, or models/role_classifier.joblib.
- Generates synthetic technical resumes covering all 11 supported role categories
  without personal identifiers (names, emails, phones, addresses, URLs, institutions)
  and without injecting target class labels as shortcut headers/titles.
- Splits strictly by independent structural template families (9 train / 3 val / 3 test)
  so no phrasing skeleton crosses split boundaries or 5-fold CV folds.
- Audits generated texts and fitted TF-IDF vocabulary for PII patterns and direct label leakage.
- Saves the resulting artifact to models/role_classifier_portfolio.joblib (ignored by Git
  unless explicitly approved) without modifying models/role_classifier.joblib.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import scipy
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

PROJECT_ROOT = Path(__file__).resolve().parent
MODELS_DIR = PROJECT_ROOT / "models"
DOCS_DIR = PROJECT_ROOT / "docs"
PORTFOLIO_MODEL_PATH = MODELS_DIR / "role_classifier_portfolio.joblib"
PORTFOLIO_METRICS_PATH = MODELS_DIR / "portfolio_model_metrics.json"
PORTFOLIO_REPORT_MD_PATH = DOCS_DIR / "PORTFOLIO_MODEL_EVALUATION.md"

RANDOM_SEED = 20261204
SAMPLES_PER_CLASS_PER_FAMILY = 16  # 16 * 15 families = 240 per class -> 2,640 total

# Exact 11 target classes supported by ResumeAI (verified from original classifier schema)
ROLE_CLASSES = [
    "Business Analyst",
    "Frontend Developer",
    "Full Stack Developer",
    "Hadoop Developer",
    "Java Developer",
    "PHP Developer",
    "Project Manager",
    "QA / Test Engineer",
    "Scrum Master",
    "Software Developer",
    "Technical Program Manager",
]

# Shared cross-functional engineering context (realistic overlap, zero leakage)
SHARED_DOMAINS = [
    "cloud SaaS platforms",
    "enterprise financial workflows",
    "digital healthcare systems",
    "e-commerce order platforms",
    "logistics and supply-chain operations",
    "subscription billing infrastructure",
    "internal analytics portals",
    "B2B customer self-service portals",
]

SHARED_PRACTICES = [
    "peer code reviews and documentation",
    "version control with Git and pull request workflows",
    "collaborative sprint planning and cross-team coordination",
    "production issue investigation and root-cause tracking",
    "CI/CD pipeline integration and automated quality checks",
    "SQL database querying and structured data validation",
    "containerized deployment workflows using Docker",
    "monitoring operational metrics and service reliability",
]

SENIORITY_PHRASES = [
    ("entry-level", "1-2 years", "contributed to module implementation and team deliverables"),
    ("mid-level", "3-5 years", "owned feature delivery end-to-end across product iterations"),
    ("senior", "6+ years", "led technical execution, mentored teammates, and shaped architecture"),
]

EDUCATION_DOMAINS = [
    "Bachelor of Science in Computer Science",
    "Bachelor of Technology in Information Technology",
    "Bachelor of Engineering in Software Engineering",
    "Master of Science in Computer Applications",
    "Bachelor degree in Engineering and Computing Systems",
    "Postgraduate Diploma in Software Systems and Analytics",
]

# Role blueprints intentionally OMIT exact target class labels to prevent shortcut leakage.
ROLE_BLUEPRINTS = {
    "Business Analyst": {
        "core_skills": [
            "requirements elicitation", "BRD authoring", "FRD specifications", "BPMN 2.0",
            "UML process modeling", "user acceptance testing", "gap analysis", "traceability matrix",
            "SQL reporting", "Power BI", "Tableau dashboards", "KPI definition",
            "use case modeling", "process re-engineering", "Excel pivot modeling", "JIRA",
        ],
        "secondary_skills": [
            "wireframing", "data mapping", "stakeholder interviews", "acceptance criteria",
            "change impact assessment", "SQL joins", "regulatory compliance analysis", "Confluence",
        ],
        "actions": [
            "elicited functional and non-functional requirements via structured stakeholder workshops",
            "authored BRD, FRD, and requirement traceability matrices aligning product scope with business rules",
            "mapped current-state and future-state operational workflows using BPMN and UML sequence diagrams",
            "wrote multi-table SQL validation queries to reconcile source-to-target financial reporting metrics",
            "built interactive Power BI and Tableau executive KPI dashboards tracking conversion and SLA variance",
            "coordinated user acceptance testing cycles, triaged functional defects, and secured business sign-off",
            "performed root-cause gap analysis on billing discrepancies and standardized acceptance criteria templates",
        ],
        "outcomes": [
            "cut requirements ambiguity rework across engineering handoffs",
            "standardized KPI definitions across finance and operations reporting",
            "accelerated UAT sign-off cycles for quarterly platform updates",
            "identified operational bottlenecks through quantitative funnel analysis",
        ],
    },
    "Frontend Developer": {
        "core_skills": [
            "HTML5", "CSS3", "Tailwind CSS", "Sass", "JavaScript", "TypeScript",
            "React", "Next.js", "Redux Toolkit", "Vue.js", "Angular",
            "responsive design", "WCAG accessibility", "Core Web Vitals", "Jest", "React Testing Library",
        ],
        "secondary_skills": [
            "Figma handoff", "CSS Grid", "Flexbox", "Webpack", "Vite", "REST API integration",
            "GraphQL client", "SPA routing", "ARIA attributes", "browser DevTools profiling",
        ],
        "actions": [
            "built responsive single-page user interfaces with React, TypeScript, and modular CSS architecture",
            "translated Figma design systems into reusable accessible UI component libraries compliant with WCAG AA",
            "optimized client bundle splitting, lazy loading, and Core Web Vitals LCP scores in browser apps",
            "managed complex asynchronous client state using Redux Toolkit, React Query, and optimistic updates",
            "integrated browser-side REST and GraphQL APIs with client-side validation and graceful fallback states",
            "authored Jest and React Testing Library component unit tests covering keyboard navigation and edge UI states",
            "crafted responsive-first layouts with Tailwind CSS, CSS Grid, and cross-browser rendering checks",
        ],
        "outcomes": [
            "improved Lighthouse performance and accessibility audit scores",
            "eliminated layout shifts across desktop and handheld viewports",
            "reduced UI regression defects via reusable design-token primitives",
            "delivered interactive multi-step forms with instant client validation",
        ],
    },
    "Full Stack Developer": {
        "core_skills": [
            "React", "TypeScript", "JavaScript", "Node.js", "Express", "Python", "FastAPI",
            "Django", "PostgreSQL", "MongoDB", "Redis", "REST API", "GraphQL",
            "Docker", "JWT authentication", "Tailwind CSS",
        ],
        "secondary_skills": [
            "Prisma", "SQLAlchemy", "OAuth2", "WebSockets", "Nginx", "GitHub Actions",
            "Docker Compose", "pagination design", "schema migrations", "SSR",
        ],
        "actions": [
            "delivered end-to-end web features spanning React TypeScript UI components and FastAPI or Express endpoints",
            "designed normalized PostgreSQL schemas, Alembic or Prisma migrations, and indexed relational queries",
            "implemented stateless JWT and OAuth2 session flows across SPA clients and REST API backends",
            "paired Redis caching with Node.js APIs and React frontend views to keep dashboard queries responsive",
            "containerized client UI, backend API server, and Postgres database stacks with Docker Compose",
            "built real-time notification feeds using WebSockets on Node.js servers consumed by React hooks",
            "owned feature slices from UI wireframe implementation to backend business logic and database persistence",
        ],
        "outcomes": [
            "unified frontend-backend API contracts with shared validation schemas",
            "reduced end-to-end feature cycle time across browser UI and server persistence",
            "supported seamless multi-role web workflows in containerized deployments",
            "improved page data responsiveness via backend caching and client state sync",
        ],
    },
    "Hadoop Developer": {
        "core_skills": [
            "Hadoop", "HDFS", "MapReduce", "Apache Hive", "Apache Pig", "HBase",
            "Apache Spark", "Sqoop", "Flume", "Oozie", "YARN",
            "Parquet", "Avro", "ORC", "PySpark", "Apache Kafka",
        ],
        "secondary_skills": [
            "Cloudera CDP", "AWS EMR", "HiveQL", "Zookeeper", "Kerberos cluster security",
            "Impala", "partition pruning", "skew handling", "cluster capacity tuning",
        ],
        "actions": [
            "engineered distributed batch ingestion pipelines landing multi-terabyte logs into HDFS clusters",
            "wrote custom MapReduce and PySpark transformations converting raw JSON feeds into partitioned Parquet tables",
            "tuned Apache HiveQL queries using dynamic partitioning, bucketing, and ORC compression to reduce shuffle I/O",
            "orchestrated multi-stage ETL workflows with Apache Oozie coordinators and Sqoop incremental database imports",
            "configured YARN memory containers, executor parallelism, and Spark shuffle partitions across cluster nodes",
            "built near-real-time Flume and Kafka streaming ingestion sinks feeding HBase columnar operational stores",
            "resolved data skew and small-file compaction bottlenecks in HDFS name-node directories",
        ],
        "outcomes": [
            "cut nightly batch warehouse SLA runtimes significantly across cluster nodes",
            "shrunk HDFS storage footprint through columnar Parquet and Snappy encoding",
            "stabilized YARN resource utilization across multi-tenant analytics workloads",
            "processed high-volume historical clickstream archives reliably",
        ],
    },
    "Java Developer": {
        "core_skills": [
            "Java 17", "Java 21", "Spring Boot", "Spring MVC", "Spring Security", "Hibernate",
            "JPA", "Maven", "Gradle", "JUnit 5", "Mockito",
            "Apache Kafka", "Microservices", "PostgreSQL", "Oracle SQL", "JVM tuning",
        ],
        "secondary_skills": [
            "Spring Cloud", "CompletableFuture", "ExecutorService", "Feign client", "Swagger OpenAPI",
            "GC profiling", "SonarQube", "Ehcache", "Docker", "Kubernetes",
        ],
        "actions": [
            "built resilient Spring Boot microservices using Spring Data JPA, Hibernate ORM, and PostgreSQL",
            "implemented role-based Spring Security filters, OAuth2 resource servers, and OpenAPI endpoint contracts",
            "tuned JVM heap sizing, G1GC pause targets, and JDBC HikariCP connection pools under peak load",
            "designed concurrent Java workflows using CompletableFuture pipelines and bounded thread pools",
            "developed Kafka producers and idempotent consumers in Spring Boot handling financial ledger events",
            "wrote comprehensive JUnit 5 and Mockito unit and Testcontainers integration test suites built with Maven",
            "refactored monolithic EJBs into stateless RESTful Spring services packaged cleanly with Gradle",
        ],
        "outcomes": [
            "improved p99 JVM service latency under sustained concurrent request bursts",
            "increased automated Maven test coverage across core domain services",
            "eliminated ORM N+1 query bottlenecks in high-throughput transactional APIs",
            "delivered backward-compatible REST endpoints for enterprise consumers",
        ],
    },
    "PHP Developer": {
        "core_skills": [
            "PHP 8", "Laravel", "Symfony", "CodeIgniter", "Composer", "Eloquent ORM",
            "Doctrine ORM", "MySQL", "MariaDB", "PHPUnit", "Blade templates",
            "PSR-4", "PSR-12", "WordPress", "WooCommerce", "Nginx PHP-FPM",
        ],
        "secondary_skills": [
            "Twig", "Laravel Queue", "Redis Horizon", "PDO prepared statements", "REST JSON APIs",
            "jQuery", "Bootstrap", "cron workers", "Xdebug profiling",
        ],
        "actions": [
            "developed modular web applications and REST endpoints on PHP 8 and Laravel using Eloquent ORM",
            "built Symfony bundles structured around Dependency Injection, Doctrine migrations, and PSR-4 autoloading",
            "optimized complex MySQL and MariaDB queries, composite indexes, and PHP-FPM OPcache configurations",
            "authored PHPUnit feature and unit suites validating controller middleware, form requests, and webhooks",
            "customized WooCommerce checkout extensions and WordPress plugin hooks following strict sanitization rules",
            "implemented asynchronous Laravel Queue background workers backed by Redis for PDF invoicing and notifications",
            "maintained Composer dependencies, strict types declarations, and PSR-12 static analysis with PHPStan",
        ],
        "outcomes": [
            "reduced MySQL query execution latency on catalog and checkout pages",
            "eliminated SQL injection and CSRF risks via prepared queries and framework guards",
            "upgraded legacy PHP 7 codebases cleanly to PHP 8 typed syntax",
            "maintained high uptime across Apache and Nginx PHP-FPM storefronts",
        ],
    },
    "Project Manager": {
        "core_skills": [
            "project chartering", "WBS planning", "Gantt scheduling", "critical path method",
            "RAID logs", "budget forecasting", "CapEx OpEx tracking", "vendor SOW management",
            "PMP practices", "risk mitigation", "milestone governance", "stakeholder status decks",
            "MS Project", "Smartsheet", "resource allocation", "change request control",
        ],
        "secondary_skills": [
            "PRINCE2", "earned value analysis", "procurement coordination", "escalation management",
            "timeline baseline tracking", "capacity forecasting", "release readiness sign-off",
        ],
        "actions": [
            "established work breakdown structures, Gantt schedules, and critical path baselines for multi-quarter initiatives",
            "managed annual CapEx and OpEx budgets, variance forecasts, and vendor milestone invoicing",
            "maintained live RAID logs covering risks, assumptions, issues, and external vendor dependencies",
            "led weekly steering committee reviews presenting schedule health, budget burn, and mitigation options",
            "negotiated vendor statements of work, SLA deliverables, and contract change control boards",
            "balanced cross-departmental staffing allocation charts across competing client implementation tracks",
            "tracked earned value metrics and schedule performance index across distributed delivery phases",
        ],
        "outcomes": [
            "delivered multi-vendor platform migrations within approved baseline budget",
            "prevented schedule slippage through early critical-path dependency escalation",
            "improved executive visibility across quarterly milestone commitments",
            "standardized formal project closure and lessons-learned handoffs",
        ],
    },
    "QA / Test Engineer": {
        "core_skills": [
            "Selenium WebDriver", "Playwright", "Cypress", "Pytest", "TestNG",
            "Postman", "REST-assured", "JMeter", "k6 performance testing", "regression testing",
            "test plan design", "defect triage", "Jira bug tracking", "boundary value analysis",
            "Page Object Model", "CI test pipelines",
        ],
        "secondary_skills": [
            "Appium", "Cucumber BDD", "equivalence partitioning", "smoke suites", "sanity checks",
            "SQL data verification", "browser compatibility matrix", "Allure reports",
        ],
        "actions": [
            "architected Page Object Model browser automation suites in Playwright and Selenium WebDriver integrated into CI",
            "authored comprehensive test plans, requirement coverage matrices, and boundary-value edge test cases",
            "built automated API regression collections in Postman Newman and REST-assured verifying status codes and payloads",
            "executed JMeter and k6 load and stress benchmarks identifying memory leaks before release sign-off",
            "triaged reproducible defects in Jira with network traces, console logs, and database state snapshots",
            "maintained nightly smoke and regression pipelines across Chromium, Firefox, and responsive viewports",
            "performed database backend verification using SQL assertions after transactional API workflows",
        ],
        "outcomes": [
            "caught critical regression bugs prior to production release windows",
            "reduced manual regression sign-off effort via automated parallel browser execution",
            "improved defect reproducibility and turnaround speed with detailed triage logs",
            "validated throughput targets under simulated peak user concurrency",
        ],
    },
    "Scrum Master": {
        "core_skills": [
            "sprint planning", "daily standups", "sprint reviews", "sprint retrospectives",
            "backlog refinement", "velocity tracking", "burndown charts", "impediment removal",
            "Agile coaching", "Kanban WIP limits", "Jira workflow boards", "cycle time metrics",
            "servant leadership", "Definition of Done", "SAFe PI planning", "cross-squad sync",
        ],
        "secondary_skills": [
            "story point estimation", "capacity planning", "team health checks", "throughput flow",
            "Miro facilitation", "blocker escalation", "continuous improvement actions",
        ],
        "actions": [
            "facilitated sprint planning, daily standups, sprint reviews, and action-oriented retrospectives for product squads",
            "coached engineering and product teammates on Agile flow, empirical forecasting, and clear Definition of Done",
            "tracked sprint burndown, velocity stability, cycle time, and Kanban WIP limits inside Jira",
            "identified and cleared organizational blockers, external team handoff delays, and environment bottlenecks",
            "partnered with product owners during backlog refinement to slice vertical deliverables cleanly",
            "guided multi-squad dependency boards during quarterly PI planning and cross-team sync ceremonies",
            "fostered psychological safety and measurable continuous-improvement experiments across sprint boundaries",
        ],
        "outcomes": [
            "improved sprint commitment predictability across consecutive iterations",
            "shortened ticket cycle time by tightening Kanban work-in-progress limits",
            "eliminated recurring environment blockers delaying squad delivery",
            "raised team retrospective action-item completion rates",
        ],
    },
    "Software Developer": {
        "core_skills": [
            "Python", "C++", "C#", ".NET", "Go", "data structures", "algorithms",
            "object-oriented programming", "Linux systems", "unit testing", "Git",
            "SQL", "Docker", "debugging", "design patterns", "multithreading",
        ],
        "secondary_skills": [
            "gRPC", "memory profiling", "CLI tooling", "SOLID principles", "Redis",
            "asynchronous I/O", "package publishing", "automated benchmarking",
        ],
        "actions": [
            "designed modular backend libraries and application services in Python, Go, and C++ following SOLID design patterns",
            "optimized latency-critical algorithms, caching structures, and asynchronous I/O loops for production workloads",
            "built cross-platform CLI utilities and internal developer SDKs with strict unit and integration test coverage",
            "debugged race conditions, memory allocation spikes, and edge-case concurrency bugs on Linux hosts",
            "implemented gRPC and JSON network protocols with schema validation, retry backoff, and structured logging",
            "wrote clean database access layers supporting transactional integrity and parameterized queries",
            "automated build packaging, static linting, and regression benchmarks across Git release branches",
        ],
        "outcomes": [
            "reduced CPU and memory utilization across high-frequency processing paths",
            "improved codebase maintainability through refactoring and modular abstractions",
            "eliminated flaky intermittent concurrency crashes in production jobs",
            "delivered reliable core libraries consumed by multiple internal engineering teams",
        ],
    },
    "Technical Program Manager": {
        "core_skills": [
            "cross-org technical roadmaps", "RFC architecture reviews", "system dependency mapping",
            "SLO and SLA governance", "launch readiness reviews", "incident postmortem programs",
            "OKR alignment", "distributed system migrations", "security compliance milestones",
            "platform reliability", "capacity planning", "executive engineering briefings",
            "API deprecation strategy", "disaster recovery drills", "multi-team orchestration",
        ],
        "secondary_skills": [
            "DORA metrics", "change failure rate tracking", "FinOps cloud cost governance",
            "on-call operational maturity", "tech debt prioritization", "cross-region failover testing",
        ],
        "actions": [
            "orchestrated multi-quarter platform modernization programs spanning core infrastructure, security, and product teams",
            "facilitated architecture RFC reviews evaluating scalability trade-offs, API compatibility, and rollout blast radius",
            "established service-level objectives, error budget policies, and launch-readiness checklists for production services",
            "mapped complex dependency graphs across distributed microservice teams to unblock zero-downtime cloud migrations",
            "drove blameless postmortem programs and reliability remediation OKRs tracking DORA deployment metrics",
            "led executive technical briefings reconciling engineering capacity, infrastructure cost targets, and roadmap risk",
            "coordinated organization-wide disaster recovery game days and legacy API deprecation timelines",
        ],
        "outcomes": [
            "achieved zero-downtime cutovers across multi-service architectural migrations",
            "improved fleet-wide reliability and SLA adherence across tier-one services",
            "aligned distributed engineering squads around shared quarterly OKR milestones",
            "compressed cross-org launch coordination lead time for major platform initiatives",
        ],
    },
}

# 15 structurally distinct template families for leak-free grouped splitting (9 train / 3 val / 3 test)
TEMPLATE_FAMILIES = [
    {"id": "tf_00", "split": "train", "style": "executive_bullets", "length": "standard"},
    {"id": "tf_01", "split": "train", "style": "concise_summary", "length": "short"},
    {"id": "tf_02", "split": "train", "style": "chronological_cv", "length": "long"},
    {"id": "tf_03", "split": "train", "style": "skills_first_grid", "length": "standard"},
    {"id": "tf_04", "split": "train", "style": "narrative_prose", "length": "standard"},
    {"id": "tf_05", "split": "train", "style": "project_focused", "length": "long"},
    {"id": "tf_06", "split": "train", "style": "compact_profile", "length": "short"},
    {"id": "tf_07", "split": "train", "style": "impact_metrics_first", "length": "standard"},
    {"id": "tf_08", "split": "train", "style": "competency_matrix", "length": "long"},
    {"id": "tf_09", "split": "val", "style": "modern_portfolio_card", "length": "standard"},
    {"id": "tf_10", "split": "val", "style": "brief_abstract", "length": "short"},
    {"id": "tf_11", "split": "val", "style": "architectural_dossier", "length": "long"},
    {"id": "tf_12", "split": "test", "style": "hybrid_two_part", "length": "standard"},
    {"id": "tf_13", "split": "test", "style": "micro_snapshot", "length": "short"},
    {"id": "tf_14", "split": "test", "style": "deliverable_ledger", "length": "long"},
]

ADJACENT_ROLES = {
    "Business Analyst": ["Project Manager", "Scrum Master", "Technical Program Manager"],
    "Frontend Developer": ["Full Stack Developer", "QA / Test Engineer"],
    "Full Stack Developer": ["Frontend Developer", "Software Developer", "Java Developer", "PHP Developer"],
    "Hadoop Developer": ["Software Developer", "Java Developer"],
    "Java Developer": ["Software Developer", "Full Stack Developer"],
    "PHP Developer": ["Full Stack Developer", "Frontend Developer"],
    "Project Manager": ["Technical Program Manager", "Scrum Master", "Business Analyst"],
    "QA / Test Engineer": ["Software Developer", "Frontend Developer", "Scrum Master"],
    "Scrum Master": ["Project Manager", "Business Analyst", "Technical Program Manager"],
    "Software Developer": ["Full Stack Developer", "Java Developer", "QA / Test Engineer"],
    "Technical Program Manager": ["Project Manager", "Scrum Master", "Software Developer"],
}

# Independently authored challenge resumes written completely outside the procedural generator.
# Includes standard domain summaries across all 11 classes plus realistic borderline / noisy profiles.
# Contains zero PII and zero exact target role title labels.
INDEPENDENT_CHALLENGE_RESUMES = [
    (
        "Business Analyst",
        "Analytical specialist focused on requirements discovery, BPMN workflow diagrams, FRD authoring, SQL cohort reconciliation, "
        "Power BI KPI dashboards, and UAT sign-off coordination across billing operations.",
    ),
    (
        "Frontend Developer",
        "Crafted responsive browser interfaces in React, TypeScript, Next.js, Tailwind CSS, and HTML5. "
        "Improved Core Web Vitals, enforced WCAG AA accessibility, wired Redux Toolkit stores, and wrote Jest DOM tests.",
    ),
    (
        "Full Stack Developer",
        "Built complete web features from React and TypeScript interfaces down to FastAPI and Node.js Express services, "
        "PostgreSQL Alembic schemas, Redis caching, JWT auth, and Docker Compose orchestration.",
    ),
    (
        "Hadoop Developer",
        "Administered and tuned HDFS distributed pipelines using MapReduce, HiveQL dynamic partitioning, Pig scripts, "
        "Sqoop relational exports, Oozie scheduling, YARN container queues, and Parquet storage.",
    ),
    (
        "Java Developer",
        "Enterprise engineer writing Java 17 Spring Boot microservices backed by Hibernate JPA, Oracle SQL, Kafka consumers, "
        "Spring Security OAuth2 filters, Maven builds, JUnit 5 tests, and G1GC JVM tuning.",
    ),
    (
        "PHP Developer",
        "Web application builder using PHP 8, Laravel, Symfony bundles, Eloquent ORM, Composer packages, MySQL query optimization, "
        "PHPUnit feature tests, PSR-12 standards, and Nginx PHP-FPM deployments.",
    ),
    (
        "Project Manager",
        "Led multi-vendor delivery timelines using WBS breakdowns, Gantt baselines, critical path tracking, CapEx/OpEx budgets, "
        "vendor SOW change control, RAID risk logs, and weekly executive steering updates.",
    ),
    (
        "QA / Test Engineer",
        "Quality engineering specialist building Playwright and Selenium WebDriver Page Object suites, Postman and REST-assured API assertions, "
        "k6 load benchmarks, regression matrices, and Jira defect triage.",
    ),
    (
        "Scrum Master",
        "Agile servant leader guiding iterative delivery teams through sprint planning, daily standups, backlog refinement, "
        "sprint retrospectives, burndown velocity tracking, Kanban WIP limits, and impediment removal.",
    ),
    (
        "Software Developer",
        "Systems and backend application builder working in C++, Go, and Python Linux environments. "
        "Implemented clean object-oriented libraries, concurrent gRPC modules, memory profiling, SQL queries, and unit tests.",
    ),
    (
        "Technical Program Manager",
        "Directed cross-organization infrastructure modernization roadmaps, architecture RFC reviews, distributed microservice dependency tracking, "
        "SLO error budgets, launch readiness gates, and blameless postmortems.",
    ),
    # 4 realistic cross-functional / borderline synthetic challenge resumes
    (
        "Full Stack Developer",
        "Delivered customer self-service portals pairing React hooks and Tailwind components with Spring Boot and PostgreSQL REST services, "
        "containerized with Docker and tested end-to-end.",
    ),
    (
        "Java Developer",
        "Backend services builder maintaining Spring Boot REST endpoints, Hibernate repositories, Kafka consumers, Maven CI builds, and Docker images.",
    ),
    (
        "Project Manager",
        "Coordinated Agile engineering and vendor implementation teams using Jira boards, Gantt schedules, CapEx budget forecasts, and risk logs.",
    ),
    (
        "Business Analyst",
        "Bridged product and engineering by turning stakeholder workshops into user stories, SQL KPI reports, Tableau visuals, and UAT defect sign-offs.",
    ),
]


def _render_resume(rng: np.random.Generator, role: str, fam: dict) -> str:
    bp = ROLE_BLUEPRINTS[role]
    level_tag, years_exp, level_clause = SENIORITY_PHRASES[int(rng.integers(0, len(SENIORITY_PHRASES)))]
    domain = SHARED_DOMAINS[int(rng.integers(0, len(SHARED_DOMAINS)))]
    edu = EDUCATION_DOMAINS[int(rng.integers(0, len(EDUCATION_DOMAINS)))]

    core = list(rng.choice(bp["core_skills"], size=min(len(bp["core_skills"]), int(rng.integers(4, 9))), replace=False))
    sec = list(rng.choice(bp["secondary_skills"], size=min(len(bp["secondary_skills"]), int(rng.integers(2, 4))), replace=False))
    shared = list(rng.choice(SHARED_PRACTICES, size=int(rng.integers(1, 3)), replace=False))
    actions = list(rng.choice(bp["actions"], size=int(rng.integers(3, 5)), replace=False))
    outcomes = list(rng.choice(bp["outcomes"], size=2, replace=False))

    # Realistic cross-role skill & practice crossover on ~45% of profiles
    if float(rng.random()) < 0.45:
        adj_role = ADJACENT_ROLES[role][int(rng.integers(0, len(ADJACENT_ROLES[role])))]
        adj_bp = ROLE_BLUEPRINTS[adj_role]
        adj_skills = list(rng.choice(adj_bp["core_skills"], size=int(rng.integers(2, 4)), replace=False))
        sec.extend(adj_skills)
        if float(rng.random()) < 0.50:
            actions[-1] = str(rng.choice(adj_bp["actions"], size=1)[0])

    style = fam["style"]
    length = fam["length"]

    if length == "short":
        skills_str = ", ".join(core[:6] + sec[:2])
        if style == "concise_summary":
            return (
                f"Career Overview: {level_tag.capitalize()} specialist with {years_exp} experience in {domain}. "
                f"Core competencies include {skills_str}. Key work: {actions[0]}; {actions[1]}. Outcome: {outcomes[0]}."
            )
        if style == "compact_profile":
            return (
                f"Background ({years_exp}): Delivered solutions for {domain} focusing on {skills_str}. "
                f"Applied {shared[0]} and {actions[0]} to ensure teams {outcomes[0]}."
            )
        if style == "brief_abstract":
            return (
                f"Technical Abstract — {years_exp} across {domain}. Stack & Methods: {skills_str}. "
                f"Recently {actions[0]} and {actions[1]}."
            )
        return (
            f"Snapshot ({level_tag}, {years_exp}): Hands-on proficiency with {skills_str}. "
            f"Collaborated across {domain}; {actions[0]}; achieved measurable gains as efforts {outcomes[0]}."
        )

    skill_line = ", ".join(core)
    sec_line = ", ".join(sec)
    bullets = "\n".join(f"- {a.capitalize()}." for a in actions)

    if style == "executive_bullets":
        return (
            f"Summary\n{level_tag.capitalize()} practitioner ({years_exp}) supporting {domain}; {level_clause}.\n\n"
            f"Core Competencies\n{skill_line}; {sec_line}\n\n"
            f"Selected Highlights\n{bullets}\n- Impact: {outcomes[0].capitalize()} and {outcomes[1]}.\n\n"
            f"Education\n{edu}"
        )
    if style == "chronological_cv":
        return (
            f"Profile Summary\nOver {years_exp} contributing across {domain} while emphasizing {shared[0]}.\n\n"
            f"Technical & Operational Toolkit\nPrimary: {skill_line}\nSupporting: {sec_line}\n\n"
            f"Work History & Execution\nPhase I ({domain}):\n{bullets}\n\n"
            f"Delivery Results: Team initiatives consistently {outcomes[0]} and {outcomes[1]}.\n"
            f"Academic Foundation: {edu}"
        )
    if style == "skills_first_grid":
        return (
            f"KEY TOOLS & CAPABILITIES: {skill_line} | {sec_line}\n\n"
            f"EXPERIENCE PROFILE ({years_exp} | {level_tag})\n"
            f"Focused on {domain}. Routinely practiced {shared[0]}.\n"
            f"{bullets}\n\n"
            f"OUTCOMES DELIVERED: {outcomes[0]}; {outcomes[1]}.\n"
            f"DEGREE: {edu}"
        )
    if style == "narrative_prose":
        prose_actions = ". ".join(a.capitalize() for a in actions)
        return (
            f"Overview: Across {years_exp} in {domain}, {level_clause}. Core expertise spans {skill_line}, "
            f"complemented by {sec_line} and {shared[0]}.\n\n"
            f"Experience Narrative: {prose_actions}. Through disciplined execution, initiatives {outcomes[0]} "
            f"and consistently {outcomes[1]}.\n\n"
            f"Qualification: {edu}."
        )
    if style == "project_focused":
        return (
            f"Engineering & Delivery Profile\nExperience: {years_exp} ({level_tag}) | Domain: {domain}\n\n"
            f"Key Project Execution\n{bullets}\n\n"
            f"Cross-Functional Practices\nApplied {shared[0]} alongside {shared[-1]}.\n\n"
            f"Verified Stack\n{skill_line}, {sec_line}\n\n"
            f"Project Impact\n{outcomes[0].capitalize()}; {outcomes[1].capitalize()}.\n"
            f"Education: {edu}"
        )
    if style == "impact_metrics_first":
        return (
            f"MEASURABLE OUTCOMES\n- Successfully {outcomes[0]}.\n- Consumed across {domain} so programs {outcomes[1]}.\n\n"
            f"EXPERIENCE ({years_exp})\n{bullets}\n\n"
            f"CAPABILITIES\n{skill_line} ({sec_line})\nEducation: {edu}"
        )
    if style == "competency_matrix":
        return (
            f"Section 1 — Domain Context\n{years_exp} operating inside {domain} where {level_clause}.\n\n"
            f"Section 2 — Primary Stack\n{skill_line}\n\n"
            f"Section 3 — Secondary Tools & Collaboration\n{sec_line}; {shared[0]}\n\n"
            f"Section 4 — Responsibilities\n{bullets}\n\n"
            f"Section 5 — Results & Academic Background\n{outcomes[0].capitalize()}. {edu}."
        )
    if style == "modern_portfolio_card":
        return (
            f"[Profile] {level_tag.capitalize()} specialist | {years_exp} | {domain}\n"
            f"[Toolkit] {skill_line}, {sec_line}\n"
            f"[Work]\n{bullets}\n"
            f"[Outcomes] {outcomes[0]}; {outcomes[1]}\n"
            f"[Degree] {edu}"
        )
    if style == "architectural_dossier":
        return (
            f"Technical Dossier\nTenure: {years_exp} in {domain}\n"
            f"Core Areas: {skill_line}\nAuxiliary Skills: {sec_line}\n\n"
            f"Execution Record:\n{bullets}\n"
            f"Engineering Habits: {shared[0].capitalize()}.\n"
            f"Impact Summary: {outcomes[0].capitalize()} and {outcomes[1]}.\n"
            f"Academic Credential: {edu}"
        )
    if style == "hybrid_two_part":
        return (
            f"Part A — Expertise & Tools\n{skill_line} with supporting experience in {sec_line} ({years_exp}, {domain}).\n\n"
            f"Part B — Applied Work\n{bullets}\n"
            f"Results: Teams {outcomes[0]} while maintaining {shared[0]}.\nEducation: {edu}"
        )
    # deliverable_ledger
    return (
        f"DELIVERABLE LEDGER ({years_exp.upper()})\n"
        f"Domain Focus: {domain}\n"
        f"Capabilities: {skill_line} / {sec_line}\n"
        f"Execution Items:\n{bullets}\n"
        f"Collaboration: {shared[0]}.\n"
        f"Verified Impact: {outcomes[0]} and {outcomes[1]}.\n"
        f"Training: {edu}"
    )


def generate_synthetic_dataset() -> pd.DataFrame:
    rng = np.random.default_rng(RANDOM_SEED)
    rows = []
    seen_hashes = set()

    for fam in TEMPLATE_FAMILIES:
        for role in ROLE_CLASSES:
            generated = 0
            attempts = 0
            while generated < SAMPLES_PER_CLASS_PER_FAMILY:
                attempts += 1
                if attempts > SAMPLES_PER_CLASS_PER_FAMILY * 20:
                    raise RuntimeError(f"Failed generating unique samples for {role} / {fam['id']}")
                text = _render_resume(rng, role, fam)
                norm = " ".join(text.lower().split())
                digest = hashlib.sha256(norm.encode("utf-8")).hexdigest()
                if digest in seen_hashes:
                    continue
                seen_hashes.add(digest)
                rows.append({
                    "resume_text": text,
                    "role": role,
                    "template_family": fam["id"],
                    "split": fam["split"],
                    "text_sha256": digest,
                })
                generated += 1

    return pd.DataFrame(rows)


def audit_privacy_and_leakage(df: pd.DataFrame, vect: TfidfVectorizer) -> dict:
    # 1. Exact label string check on generated texts (ensure no target class label appears as a shortcut)
    label_hits = []
    for _, row in df.iterrows():
        low = row["resume_text"].lower()
        for role in ROLE_CLASSES:
            if role.lower() in low:
                label_hits.append((row["role"], role))
    if label_hits:
        raise AssertionError(f"Target label leakage found in synthetic texts: {label_hits[:5]}")

    # 2. PII regex audit on ALL generated texts
    pii_patterns = {
        "email_symbol": re.compile(r"@"),
        "email_provider": re.compile(r"\b(?:gmail|yahoo|outlook|hotmail|protonmail)\b", re.I),
        "long_digits_phone_zip": re.compile(r"\b\d{5,}\b"),
        "url_scheme": re.compile(r"https?://|www\.", re.I),
        "pii_field_words": re.compile(r"\b(?:phone|mobile|cell|email|address|street|avenue|boulevard|ssn|dob)\b", re.I),
    }
    text_pii_counts = {k: 0 for k in pii_patterns}
    for text in df["resume_text"]:
        for name, pat in pii_patterns.items():
            if pat.search(text):
                text_pii_counts[name] += 1

    # 3. PII regex audit on fitted TF-IDF vocabulary terms
    vocab_pii_counts = {
        "vocab_email_or_at": 0,
        "vocab_provider": 0,
        "vocab_long_digits": 0,
        "vocab_pii_words": 0,
    }
    for term in vect.vocabulary_.keys():
        if "@" in term:
            vocab_pii_counts["vocab_email_or_at"] += 1
        if re.search(r"\b(?:gmail|yahoo|outlook|hotmail|protonmail)\b", term, re.I):
            vocab_pii_counts["vocab_provider"] += 1
        if re.search(r"\b\d{5,}\b", term):
            vocab_pii_counts["vocab_long_digits"] += 1
        if re.search(r"\b(?:phone|mobile|cell|email|address|street|avenue|boulevard|ssn|dob)\b", term, re.I):
            vocab_pii_counts["vocab_pii_words"] += 1

    total_flags = sum(text_pii_counts.values()) + sum(vocab_pii_counts.values())
    if total_flags > 0:
        raise AssertionError(f"Privacy audit failed! text={text_pii_counts}, vocab={vocab_pii_counts}")

    return {
        "direct_label_leakage_hits": 0,
        "text_pii_flags": text_pii_counts,
        "vocab_pii_flags": vocab_pii_counts,
        "vocab_size": len(vect.vocabulary_),
        "status": "PASS",
    }


def check_cross_split_similarity(train_texts, val_texts, test_texts) -> dict:
    from sklearn.metrics.pairwise import cosine_similarity

    v = TfidfVectorizer(lowercase=True, stop_words="english", ngram_range=(1, 2))
    m_train = v.fit_transform(train_texts)
    m_val = v.transform(val_texts)
    m_test = v.transform(test_texts)

    sim_tv = cosine_similarity(m_train, m_val)
    sim_tt = cosine_similarity(m_train, m_test)
    sim_vt = cosine_similarity(m_val, m_test)

    return {
        "max_train_vs_val_cosine": round(float(sim_tv.max()), 4),
        "mean_max_train_vs_val_cosine": round(float(sim_tv.max(axis=0).mean()), 4),
        "max_train_vs_test_cosine": round(float(sim_tt.max()), 4),
        "mean_max_train_vs_test_cosine": round(float(sim_tt.max(axis=0).mean()), 4),
        "max_val_vs_test_cosine": round(float(sim_vt.max()), 4),
        "near_dup_train_test_ge_090": int((sim_tt.max(axis=0) >= 0.90).sum()),
        "near_dup_train_val_ge_090": int((sim_tv.max(axis=0) >= 0.90).sum()),
    }


def main():
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    DOCS_DIR.mkdir(parents=True, exist_ok=True)

    df = generate_synthetic_dataset()
    train_df = df[df["split"] == "train"].reset_index(drop=True)
    val_df = df[df["split"] == "val"].reset_index(drop=True)
    test_df = df[df["split"] == "test"].reset_index(drop=True)

    # Verify exact deduplication across entire dataset and splits
    assert df["text_sha256"].nunique() == len(df), "Exact duplicate synthetic texts detected!"
    assert set(train_df["role"]) == set(ROLE_CLASSES)
    assert set(val_df["role"]) == set(ROLE_CLASSES)
    assert set(test_df["role"]) == set(ROLE_CLASSES)

    # Verify template family separation
    assert set(train_df["template_family"]).isdisjoint(set(val_df["template_family"]))
    assert set(train_df["template_family"]).isdisjoint(set(test_df["template_family"]))
    assert set(val_df["template_family"]).isdisjoint(set(test_df["template_family"]))

    # Hyperparameter tuning strictly on Train (5-fold StratifiedGroupKFold) + Val (never Test!)
    sgkf = StratifiedGroupKFold(n_splits=5)
    for fold_idx, (tr_idx, va_idx) in enumerate(sgkf.split(train_df["resume_text"], train_df["role"], train_df["template_family"])):
        assert set(train_df.iloc[tr_idx]["role"]) == set(ROLE_CLASSES), f"Fold {fold_idx} train missing class"
        assert set(train_df.iloc[va_idx]["role"]) == set(ROLE_CLASSES), f"Fold {fold_idx} val missing class"

    candidate_grid = [
        {"C": 0.25, "min_df": 2, "sublinear_tf": True, "max_features": 20000},
        {"C": 0.5, "min_df": 2, "sublinear_tf": True, "max_features": 20000},
        {"C": 1.0, "min_df": 2, "sublinear_tf": True, "max_features": 20000},
        {"C": 1.0, "min_df": 2, "sublinear_tf": False, "max_features": 25000},
    ]

    best_cfg = None
    best_val_f1 = -1.0
    tuning_runs = []

    for cfg in candidate_grid:
        cv_f1s = []
        for tr_idx, va_idx in sgkf.split(train_df["resume_text"], train_df["role"], train_df["template_family"]):
            fold_pipe = Pipeline([
                ("vect", TfidfVectorizer(
                    lowercase=True,
                    stop_words="english",
                    ngram_range=(1, 2),
                    min_df=cfg["min_df"],
                    sublinear_tf=cfg["sublinear_tf"],
                    max_features=cfg["max_features"],
                )),
                ("clf", LinearSVC(C=cfg["C"], class_weight="balanced", random_state=42)),
            ])
            fold_pipe.fit(train_df.iloc[tr_idx]["resume_text"], train_df.iloc[tr_idx]["role"])
            preds = fold_pipe.predict(train_df.iloc[va_idx]["resume_text"])
            _, _, macro_f1, _ = precision_recall_fscore_support(train_df.iloc[va_idx]["role"], preds, average="macro", zero_division=0)
            cv_f1s.append(float(macro_f1))

        # Fit on full train split and check unseen val split
        val_pipe = Pipeline([
            ("vect", TfidfVectorizer(
                lowercase=True,
                stop_words="english",
                ngram_range=(1, 2),
                min_df=cfg["min_df"],
                sublinear_tf=cfg["sublinear_tf"],
                max_features=cfg["max_features"],
            )),
            ("clf", LinearSVC(C=cfg["C"], class_weight="balanced", random_state=42)),
        ])
        val_pipe.fit(train_df["resume_text"], train_df["role"])
        val_preds = val_pipe.predict(val_df["resume_text"])
        val_acc = float(accuracy_score(val_df["role"], val_preds))
        _, _, val_macro_f1, _ = precision_recall_fscore_support(val_df["role"], val_preds, average="macro", zero_division=0)

        run_summary = {
            "params": cfg,
            "cv5_mean_macro_f1": round(float(np.mean(cv_f1s)), 4),
            "cv5_std_macro_f1": round(float(np.std(cv_f1s)), 4),
            "val_accuracy": round(val_acc, 4),
            "val_macro_f1": round(float(val_macro_f1), 4),
        }
        tuning_runs.append(run_summary)
        if val_macro_f1 > best_val_f1:
            best_val_f1 = float(val_macro_f1)
            best_cfg = cfg

    # Fit final model on Train + Val after locking hyperparameters (Test remains strictly untouched during selection!)
    train_val_df = pd.concat([train_df, val_df], ignore_index=True)
    final_pipeline = Pipeline([
        ("vect", TfidfVectorizer(
            lowercase=True,
            stop_words="english",
            ngram_range=(1, 2),
            min_df=best_cfg["min_df"],
            sublinear_tf=best_cfg["sublinear_tf"],
            max_features=best_cfg["max_features"],
        )),
        ("clf", LinearSVC(C=best_cfg["C"], class_weight="balanced", random_state=42)),
    ])
    final_pipeline.fit(train_val_df["resume_text"], train_val_df["role"])

    # Single final evaluation on unseen Holdout Test set
    y_test = test_df["role"]
    y_pred = final_pipeline.predict(test_df["resume_text"])
    test_acc = float(accuracy_score(y_test, y_pred))
    macro_p, macro_r, macro_f1, _ = precision_recall_fscore_support(y_test, y_pred, average="macro", zero_division=0)
    weighted_p, weighted_r, weighted_f1, _ = precision_recall_fscore_support(y_test, y_pred, average="weighted", zero_division=0)
    report_dict = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
    cm = confusion_matrix(y_test, y_pred, labels=ROLE_CLASSES).tolist()

    # Cross-split near-duplicate audit
    sim_audit = check_cross_split_similarity(
        train_df["resume_text"].tolist(),
        val_df["resume_text"].tolist(),
        test_df["resume_text"].tolist(),
    )

    # Privacy & leakage audit
    privacy_audit = audit_privacy_and_leakage(df, final_pipeline.named_steps["vect"])

    # Independent challenge resume evaluation
    challenge_results = []
    challenge_correct = 0
    for expected_role, c_text in INDEPENDENT_CHALLENGE_RESUMES:
        pred_role = str(final_pipeline.predict([c_text])[0])
        is_match = pred_role == expected_role
        if is_match:
            challenge_correct += 1
        challenge_results.append({
            "expected_role": expected_role,
            "predicted_role": pred_role,
            "match": is_match,
        })

    # Save portfolio artifact ONLY (never touches role_classifier.joblib)
    joblib.dump(final_pipeline, PORTFOLIO_MODEL_PATH, compress=3)
    model_sha256 = hashlib.sha256(PORTFOLIO_MODEL_PATH.read_bytes()).hexdigest().upper()
    model_size_bytes = PORTFOLIO_MODEL_PATH.stat().st_size

    metrics_payload = {
        "model_file": "models/role_classifier_portfolio.joblib",
        "model_sha256": model_sha256,
        "model_size_bytes": model_size_bytes,
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "data_origin": "100% synthetic programmatic generation (separate from original academic dataset and evaluation)",
        "architecture": "TfidfVectorizer(stop_words='english', ngram_range=(1,2)) + LinearSVC(class_weight='balanced')",
        "selected_hyperparameters": best_cfg,
        "tuning_runs_on_train_cv5_and_val": tuning_runs,
        "dataset_summary": {
            "total_samples": int(len(df)),
            "num_classes": len(ROLE_CLASSES),
            "classes": ROLE_CLASSES,
            "class_distribution": dict(Counter(df["role"])),
            "template_families_total": len(TEMPLATE_FAMILIES),
            "split_template_counts": {"train": 9, "val": 3, "test": 3},
            "split_sample_counts": {
                "train": int(len(train_df)),
                "val": int(len(val_df)),
                "test": int(len(test_df)),
            },
            "exact_duplicates": int(len(df) - df["text_sha256"].nunique()),
            "cross_split_similarity_audit": sim_audit,
        },
        "holdout_test_metrics": {
            "accuracy": round(test_acc, 4),
            "macro_precision": round(float(macro_p), 4),
            "macro_recall": round(float(macro_r), 4),
            "macro_f1": round(float(macro_f1), 4),
            "weighted_precision": round(float(weighted_p), 4),
            "weighted_recall": round(float(weighted_r), 4),
            "weighted_f1": round(float(weighted_f1), 4),
            "classification_report": report_dict,
            "confusion_matrix_labels": ROLE_CLASSES,
            "confusion_matrix": cm,
        },
        "independent_challenge_resumes": {
            "total": len(challenge_results),
            "correct": challenge_correct,
            "accuracy": round(challenge_correct / len(challenge_results), 4),
            "predictions": challenge_results,
        },
        "privacy_and_leakage_audit": privacy_audit,
        "training_environment": {
            "python": sys.version.split()[0],
            "scikit_learn": sklearn.__version__,
            "joblib": joblib.__version__,
            "pandas": pd.__version__,
            "numpy": np.__version__,
            "scipy": scipy.__version__,
        },
    }

    PORTFOLIO_METRICS_PATH.write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")

    md_lines = [
        "# Portfolio Synthetic Model Evaluation",
        "",
        "> **Disclosure:** `models/role_classifier_portfolio.joblib` is trained exclusively on programmatically generated synthetic resume text for public portfolio deployment. Its metrics below are **completely separate** from the original college project evaluation (`role_classifier.joblib`).",
        "",
        "## Dataset & Split Design",
        f"- **Total synthetic samples:** {len(df)} across {len(ROLE_CLASSES)} roles ({SAMPLES_PER_CLASS_PER_FAMILY * len(TEMPLATE_FAMILIES)} per class)",
        "- **Template families:** 15 structurally independent families (`9` train = "
        f"{len(train_df)}, `3` val = {len(val_df)}, `3` test = {len(test_df)})",
        f"- **Exact duplicate count:** {metrics_payload['dataset_summary']['exact_duplicates']}",
        f"- **Max Train vs Test TF-IDF cosine similarity:** {sim_audit['max_train_vs_test_cosine']}",
        f"- **Privacy & direct-label-leakage audit:** `{privacy_audit['status']}` (`vocab_size={privacy_audit['vocab_size']}`)",
        "",
        "## Holdout Test Results (Unseen Template Families)",
        f"- **Accuracy:** {metrics_payload['holdout_test_metrics']['accuracy']:.4f}",
        f"- **Macro Precision / Recall / F1:** {metrics_payload['holdout_test_metrics']['macro_precision']:.4f} / "
        f"{metrics_payload['holdout_test_metrics']['macro_recall']:.4f} / {metrics_payload['holdout_test_metrics']['macro_f1']:.4f}",
        f"- **Weighted F1:** {metrics_payload['holdout_test_metrics']['weighted_f1']:.4f}",
        f"- **Independent challenge resumes:** {challenge_correct}/{len(challenge_results)} ({metrics_payload['independent_challenge_resumes']['accuracy']:.4f})",
        "",
        "## Artifact Metadata",
        f"- **File:** `models/role_classifier_portfolio.joblib` ({model_size_bytes:,} bytes)",
        f"- **SHA-256:** `{model_sha256}`",
        f"- **Versions:** Python `{sys.version.split()[0]}`, scikit-learn `{sklearn.__version__}`, joblib `{joblib.__version__}`",
    ]
    PORTFOLIO_REPORT_MD_PATH.write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print("PORTFOLIO_TRAINING_COMPLETE", json.dumps({
        "model_path": str(PORTFOLIO_MODEL_PATH),
        "sha256": model_sha256,
        "size_bytes": model_size_bytes,
        "test_accuracy": metrics_payload["holdout_test_metrics"]["accuracy"],
        "test_macro_f1": metrics_payload["holdout_test_metrics"]["macro_f1"],
        "challenge_correct": f"{challenge_correct}/{len(challenge_results)}",
    }))


if __name__ == "__main__":
    main()
