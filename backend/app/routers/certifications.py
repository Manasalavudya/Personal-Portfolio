from typing import List, Optional

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import Certification, User
from app.schemas.portfolio import (
    CertificationCreate,
    CertificationResponse,
    CertificationUpdate,
)
from app.services.file_service import save_certificate_upload

router = APIRouter(prefix="/api/certifications", tags=["Certifications"])


@router.get("", response_model=List[CertificationResponse])
def list_certifications(
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """List certifications and achievements, optionally filtered by category."""
    query = db.query(Certification)
    if category and category.lower() != "all":
        query = query.filter(Certification.category == category)
    return query.order_by(
        Certification.display_order.asc(), Certification.id.desc()
    ).all()


@router.post(
    "", response_model=CertificationResponse, status_code=status.HTTP_201_CREATED
)
def create_certification(
    payload: CertificationCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Create a certification or achievement entry via JSON (Admin only)."""
    cert = Certification(**payload.model_dump(), user_id=current_admin.id)
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert


@router.post(
    "/with-file",
    response_model=CertificationResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_certification_with_file(
    title: str = Form(...),
    issuer: str = Form(...),
    category: str = Form(...),
    issue_date: Optional[str] = Form(default=None),
    credential_id: Optional[str] = Form(default=None),
    credential_url: Optional[str] = Form(default=None),
    description: Optional[str] = Form(default=None),
    display_order: int = Form(default=0),
    file: Optional[UploadFile] = File(default=None),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Create a certification entry with an optional uploaded image or PDF."""
    file_url: Optional[str] = None
    file_type: Optional[str] = None
    if file and file.filename:
        file_url, file_type = await save_certificate_upload(file)

    cert = Certification(
        title=title.strip(),
        issuer=issuer.strip(),
        category=category.strip(),
        issue_date=issue_date.strip() if issue_date else None,
        credential_id=credential_id.strip() if credential_id else None,
        credential_url=credential_url.strip() if credential_url else None,
        description=description.strip() if description else None,
        display_order=display_order,
        file_url=file_url,
        file_type=file_type,
        user_id=current_admin.id,
    )
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert


@router.post("/{cert_id}/upload-file", response_model=CertificationResponse)
async def upload_certification_file(
    cert_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Upload or replace an image/PDF certificate for an existing entry."""
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )

    file_url, file_type = await save_certificate_upload(file)
    cert.file_url = file_url
    cert.file_type = file_type
    cert.user_id = current_admin.id
    db.commit()
    db.refresh(cert)
    return cert


@router.put("/{cert_id}", response_model=CertificationResponse)
def update_certification(
    cert_id: int,
    payload: CertificationUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update a certification or achievement entry (Admin only)."""
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(cert, field, value)
    cert.user_id = current_admin.id
    db.commit()
    db.refresh(cert)
    return cert


@router.delete("/{cert_id}")
def delete_certification(
    cert_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete a certification entry (Admin only)."""
    cert = db.query(Certification).filter(Certification.id == cert_id).first()
    if not cert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Certification not found."
        )
    db.delete(cert)
    db.commit()
    return {"status": "deleted", "id": cert_id}
