from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import Experience, User
from app.schemas.portfolio import ExperienceCreate, ExperienceResponse, ExperienceUpdate

router = APIRouter(prefix="/api/experiences", tags=["Experience & Internships"])


@router.get("", response_model=List[ExperienceResponse])
def list_experiences(db: Session = Depends(get_db)):
    """List internships and professional experiences ordered for timeline display."""
    return (
        db.query(Experience)
        .order_by(Experience.display_order.asc(), Experience.id.desc())
        .all()
    )


@router.post("", response_model=ExperienceResponse, status_code=status.HTTP_201_CREATED)
def create_experience(
    payload: ExperienceCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Add an internship or work experience entry (Admin only)."""
    exp = Experience(**payload.model_dump(), user_id=current_admin.id)
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


@router.put("/{experience_id}", response_model=ExperienceResponse)
def update_experience(
    experience_id: int,
    payload: ExperienceUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update an experience entry (Admin only)."""
    exp = db.query(Experience).filter(Experience.id == experience_id).first()
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found."
        )
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(exp, field, value)
    exp.user_id = current_admin.id
    db.commit()
    db.refresh(exp)
    return exp


@router.delete("/{experience_id}")
def delete_experience(
    experience_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete an experience entry (Admin only)."""
    exp = db.query(Experience).filter(Experience.id == experience_id).first()
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Experience not found."
        )
    db.delete(exp)
    db.commit()
    return {"status": "deleted", "id": experience_id}
