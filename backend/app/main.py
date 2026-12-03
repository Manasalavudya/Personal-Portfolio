from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import Base, SessionLocal, engine, get_db
from app.routers import (
    analytics,
    auth,
    certifications,
    contact,
    education,
    experiences,
    profile,
    projects,
    resume,
    skills,
)
from app.seed import seed_database

settings = get_settings()


def _ensure_upload_dirs() -> None:
    for subdir in ("profile", "projects", "certificates", "resume"):
        (settings.UPLOAD_DIR / subdir).mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize database tables, upload directories, and editable sample seed data."""
    _ensure_upload_dirs()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Full Stack Personal Portfolio Backend API (FastAPI + SQLAlchemy + MySQL)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_ensure_upload_dirs()
app.mount(
    "/uploads",
    StaticFiles(directory=str(settings.UPLOAD_DIR)),
    name="uploads",
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(skills.router)
app.include_router(projects.router)
app.include_router(education.router)
app.include_router(certifications.router)
app.include_router(experiences.router)
app.include_router(contact.router)
app.include_router(resume.router)
app.include_router(analytics.router)


@app.get("/api/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    """Verify API and database connectivity."""
    db.execute(text("SELECT 1"))
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "environment": settings.ENVIRONMENT,
    }
