import hashlib

from fastapi import APIRouter, Depends, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import (
    Certification,
    ContactMessage,
    Project,
    Skill,
    User,
    VisitorAnalytic,
)
from app.schemas.portfolio import (
    ContactResponse,
    DashboardSummaryResponse,
    VisitTrackRequest,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics & Dashboard"])


@router.post("/visit", status_code=status.HTTP_201_CREATED)
def track_visit(
    payload: VisitTrackRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """Record a public page visit in visitor_analytics."""
    client_ip = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("user-agent", "")[:500]
    raw_fingerprint = f"{client_ip}|{user_agent}"
    visitor_hash = hashlib.sha256(raw_fingerprint.encode("utf-8")).hexdigest()

    entry = VisitorAnalytic(
        page_path=(payload.page_path or "/")[:255],
        visitor_hash=visitor_hash,
        referrer=(payload.referrer or "")[:500] or None,
        user_agent=user_agent or None,
    )
    db.add(entry)
    db.commit()
    return {"status": "recorded"}


@router.get("/dashboard", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Return aggregate portfolio metrics and recent contact messages (Admin only)."""
    total_visitors = db.query(func.count(VisitorAnalytic.id)).scalar() or 0
    unique_visitors = (
        db.query(func.count(func.distinct(VisitorAnalytic.visitor_hash))).scalar() or 0
    )
    total_projects = db.query(func.count(Project.id)).scalar() or 0
    total_messages = db.query(func.count(ContactMessage.id)).scalar() or 0
    unread_messages = (
        db.query(func.count(ContactMessage.id))
        .filter(ContactMessage.is_read.is_(False))
        .scalar()
        or 0
    )
    total_certifications = db.query(func.count(Certification.id)).scalar() or 0
    total_skills = db.query(func.count(Skill.id)).scalar() or 0

    recent_messages = (
        db.query(ContactMessage)
        .order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc())
        .limit(5)
        .all()
    )

    top_pages_rows = (
        db.query(
            VisitorAnalytic.page_path,
            func.count(VisitorAnalytic.id).label("visits"),
        )
        .group_by(VisitorAnalytic.page_path)
        .order_by(func.count(VisitorAnalytic.id).desc())
        .limit(5)
        .all()
    )

    return DashboardSummaryResponse(
        total_visitors=total_visitors,
        unique_visitors=unique_visitors,
        total_projects=total_projects,
        total_contact_messages=total_messages,
        unread_messages=unread_messages,
        total_certifications=total_certifications,
        total_skills=total_skills,
        recent_messages=[ContactResponse.model_validate(m) for m in recent_messages],
        top_pages=[{"page_path": row[0], "visits": row[1]} for row in top_pages_rows],
    )
