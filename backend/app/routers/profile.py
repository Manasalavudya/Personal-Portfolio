from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import PersonalInformation, SocialLink, User
from app.schemas.portfolio import (
    PersonalInfoResponse,
    PersonalInfoUpdate,
    SocialLinkCreate,
    SocialLinkResponse,
    SocialLinkUpdate,
)
from app.services.file_service import save_image_upload

router = APIRouter(tags=["Profile & Social Links"])


def _build_profile_response(db: Session) -> PersonalInfoResponse:
    profile = db.query(PersonalInformation).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Personal profile has not been initialized.",
        )
    social_links = (
        db.query(SocialLink)
        .filter(SocialLink.is_visible.is_(True))
        .order_by(SocialLink.display_order.asc(), SocialLink.id.asc())
        .all()
    )
    data = PersonalInfoResponse.model_validate(profile)
    data.social_links = [
        SocialLinkResponse.model_validate(link) for link in social_links
    ]
    return data


@router.get("/api/profile", response_model=PersonalInfoResponse)
def get_profile(db: Session = Depends(get_db)):
    """Get public personal portfolio profile and visible social links."""
    return _build_profile_response(db)


@router.put("/api/profile", response_model=PersonalInfoResponse)
def update_profile(
    payload: PersonalInfoUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update portfolio owner personal information."""
    profile = db.query(PersonalInformation).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Personal profile not found.",
        )

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(profile, field, value)
    profile.user_id = current_admin.id

    db.commit()
    db.refresh(profile)
    return _build_profile_response(db)


@router.post("/api/profile/upload-image", response_model=PersonalInfoResponse)
async def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Upload or replace the portfolio profile photo."""
    profile = db.query(PersonalInformation).first()
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Personal profile not found.",
        )

    image_url = await save_image_upload(file, subdir="profile")
    profile.profile_image_url = image_url
    profile.user_id = current_admin.id
    db.commit()
    db.refresh(profile)
    return _build_profile_response(db)


@router.get("/api/social-links", response_model=List[SocialLinkResponse])
def list_social_links(
    include_hidden: bool = False,
    db: Session = Depends(get_db),
):
    """List social media links."""
    query = db.query(SocialLink)
    if not include_hidden:
        query = query.filter(SocialLink.is_visible.is_(True))
    return query.order_by(SocialLink.display_order.asc(), SocialLink.id.asc()).all()


@router.post(
    "/api/social-links",
    response_model=SocialLinkResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_social_link(
    payload: SocialLinkCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Add a new social media link."""
    link = SocialLink(**payload.model_dump(), user_id=current_admin.id)
    db.add(link)
    db.commit()
    db.refresh(link)
    return link


@router.put("/api/social-links/{link_id}", response_model=SocialLinkResponse)
def update_social_link(
    link_id: int,
    payload: SocialLinkUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update an existing social media link."""
    link = db.query(SocialLink).filter(SocialLink.id == link_id).first()
    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Social link not found."
        )
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(link, field, value)
    link.user_id = current_admin.id
    db.commit()
    db.refresh(link)
    return link


@router.delete("/api/social-links/{link_id}")
def delete_social_link(
    link_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete a social media link."""
    link = db.query(SocialLink).filter(SocialLink.id == link_id).first()
    if not link:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Social link not found."
        )
    db.delete(link)
    db.commit()
    return {"status": "deleted", "id": link_id}
