import re
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import Project, User
from app.schemas.portfolio import ProjectCreate, ProjectResponse, ProjectUpdate
from app.services.file_service import save_image_upload

router = APIRouter(prefix="/api/projects", tags=["Projects"])


def _slugify(title: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return base or "project"


def _unique_slug(db: Session, requested_slug: str, exclude_id: Optional[int] = None) -> str:
    candidate = _slugify(requested_slug)
    counter = 1
    while True:
        query = db.query(Project).filter(Project.slug == candidate)
        if exclude_id is not None:
            query = query.filter(Project.id != exclude_id)
        if not query.first():
            return candidate
        counter += 1
        candidate = f"{_slugify(requested_slug)}-{counter}"


@router.get("", response_model=List[ProjectResponse])
def list_projects(
    category: Optional[str] = Query(default=None),
    technology: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """List portfolio projects with optional category, technology, and search filters."""
    projects = (
        db.query(Project)
        .order_by(Project.display_order.asc(), Project.id.asc())
        .all()
    )

    if category and category.lower() != "all":
        cat_lower = category.strip().lower()
        projects = [p for p in projects if p.category.lower() == cat_lower]

    if technology and technology.lower() != "all":
        tech_lower = technology.strip().lower()
        projects = [
            p
            for p in projects
            if any(t.lower() == tech_lower for t in (p.technologies or []))
        ]

    if search:
        term = search.strip().lower()
        projects = [
            p
            for p in projects
            if term in p.title.lower()
            or term in p.short_description.lower()
            or any(term in t.lower() for t in (p.technologies or []))
        ]

    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get a single project by ID."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )
    return project


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Create a new project (Admin only)."""
    data = payload.model_dump()
    slug_source = data.pop("slug", None) or payload.title
    slug = _unique_slug(db, slug_source)

    project = Project(**data, slug=slug, user_id=current_admin.id)
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Update an existing project (Admin only)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )

    updates = payload.model_dump(exclude_unset=True)
    if "slug" in updates and updates["slug"]:
        updates["slug"] = _unique_slug(db, updates["slug"], exclude_id=project_id)

    for field, value in updates.items():
        setattr(project, field, value)
    project.user_id = current_admin.id

    db.commit()
    db.refresh(project)
    return project


@router.post("/{project_id}/upload-image", response_model=ProjectResponse)
async def upload_project_image(
    project_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Upload or replace a project cover image."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )

    image_url = await save_image_upload(file, subdir="projects")
    project.image_url = image_url
    project.user_id = current_admin.id
    db.commit()
    db.refresh(project)
    return project


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete a project (Admin only)."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Project not found."
        )
    db.delete(project)
    db.commit()
    return {"status": "deleted", "id": project_id}
