from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import Education, User
from app.schemas.portfolio import EducationCreate, EducationResponse, EducationUpdate

router = APIRouter(prefix="/api/education", tags=["Education"])


@router.get("", response_model=List[EducationResponse])
def list_education(db: Session = Depends(get_db)):
    """List education entries ordered for timeline display."""
    return (
        db.query(Education)
        .order_by(Education.display_order.asc(), Education.id.desc())
        .all()
    )


@router.post("", response_model=EducationResponse, status_code=status.HTTP_201_CREATED)
def create_education(
    payload: EducationCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Add an education entry (Admin only)."""
    entry = Education(**payload.model_dump(), user_id=current_admin.id)
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.put("/{education_id}", response_model=EducationResponse)
def update_education(
    education_id: int,
    payload: EducationUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update an education entry (Admin only)."""
    entry = db.query(Education).filter(Education.id == education_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found."
        )
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(entry, field, value)
    entry.user_id = current_admin.id
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{education_id}")
def delete_education(
    education_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete an education entry (Admin only)."""
    entry = db.query(Education).filter(Education.id == education_id).first()
    if not entry:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Education record not found."
        )
    db.delete(entry)
    db.commit()
    return {"status": "deleted", "id": education_id}
