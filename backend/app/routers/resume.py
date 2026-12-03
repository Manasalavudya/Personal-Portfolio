from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse, RedirectResponse
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import (
    Certification,
    Education,
    Experience,
    PersonalInformation,
    Project,
    Skill,
    SocialLink,
    User,
)
from app.schemas.portfolio import (
    CertificationResponse,
    EducationResponse,
    ExperienceResponse,
    PersonalInfoResponse,
    ProjectResponse,
    ResumeSummaryResponse,
    SkillResponse,
    SocialLinkResponse,
)
from app.services.file_service import resolve_local_upload_path, save_pdf_upload

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.get("")
def download_resume(
    inline: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    """Download (or inline-view) the uploaded PDF resume."""
    profile = db.query(PersonalInformation).first()
    if not profile or not profile.resume_url:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume PDF has been uploaded yet.",
        )

    if profile.resume_url.startswith("http://") or profile.resume_url.startswith(
        "https://"
    ):
        return RedirectResponse(url=profile.resume_url)

    local_path = resolve_local_upload_path(profile.resume_url)
    if not local_path or not local_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume PDF file is missing on server storage.",
        )

    filename = profile.resume_filename or "Resume.pdf"
    disposition = "inline" if inline else "attachment"
    return FileResponse(
        path=local_path,
        media_type="application/pdf",
        headers={"Content-Disposition": f'{disposition}; filename="{filename}"'},
    )


@router.get("/summary", response_model=ResumeSummaryResponse)
def get_resume_summary(db: Session = Depends(get_db)):
    """Get structured portfolio data for the Resume page."""
    profile = db.query(PersonalInformation).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Personal profile not initialized.",
        )

    social_links = (
        db.query(SocialLink)
        .filter(SocialLink.is_visible.is_(True))
        .order_by(SocialLink.display_order.asc())
        .all()
    )
    profile_data = PersonalInfoResponse.model_validate(profile)
    profile_data.social_links = [
        SocialLinkResponse.model_validate(s) for s in social_links
    ]

    skills = (
        db.query(Skill)
        .order_by(Skill.category.asc(), Skill.display_order.asc())
        .all()
    )
    education = (
        db.query(Education)
        .order_by(Education.display_order.asc(), Education.id.desc())
        .all()
    )
    projects = (
        db.query(Project)
        .order_by(Project.display_order.asc(), Project.id.asc())
        .all()
    )
    experiences = (
        db.query(Experience)
        .order_by(Experience.display_order.asc(), Experience.id.desc())
        .all()
    )
    certifications = (
        db.query(Certification)
        .order_by(Certification.display_order.asc(), Certification.id.desc())
        .all()
    )

    return ResumeSummaryResponse(
        has_pdf=bool(profile.resume_url),
        resume_url=profile.resume_url,
        resume_filename=profile.resume_filename,
        profile=profile_data,
        skills=[SkillResponse.model_validate(s) for s in skills],
        education=[EducationResponse.model_validate(e) for e in education],
        projects=[ProjectResponse.model_validate(p) for p in projects],
        experiences=[ExperienceResponse.model_validate(ex) for ex in experiences],
        certifications=[CertificationResponse.model_validate(c) for c in certifications],
    )


@router.post("/upload", response_model=PersonalInfoResponse)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Upload or replace the portfolio PDF resume (Admin only)."""
    profile = db.query(PersonalInformation).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Personal profile not found.",
        )

    resume_url, original_filename = await save_pdf_upload(file, subdir="resume")
    profile.resume_url = resume_url
    profile.resume_filename = original_filename
    profile.user_id = current_admin.id
    db.commit()
    db.refresh(profile)

    social_links = (
        db.query(SocialLink)
        .filter(SocialLink.is_visible.is_(True))
        .order_by(SocialLink.display_order.asc())
        .all()
    )
    response = PersonalInfoResponse.model_validate(profile)
    response.social_links = [
        SocialLinkResponse.model_validate(s) for s in social_links
    ]
    return response
