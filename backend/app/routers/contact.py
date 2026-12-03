import time
from collections import defaultdict
from typing import Dict, List

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.auth import get_current_admin
from app.database import get_db
from app.models.portfolio import ContactMessage, PersonalInformation, User
from app.schemas.portfolio import (
    ContactCreate,
    ContactResponse,
    ContactSubmitResult,
)
from app.services.email_service import send_contact_notification

router = APIRouter(prefix="/api/contact", tags=["Contact"])

# Simple in-memory sliding window rate limiter per IP (anti-spam protection)
_RATE_WINDOW_SECONDS = 300
_MAX_SUBMISSIONS_PER_WINDOW = 5
_submission_log: Dict[str, List[float]] = defaultdict(list)


def _check_rate_limit(client_ip: str) -> None:
    now = time.time()
    recent = [
        ts for ts in _submission_log[client_ip] if now - ts < _RATE_WINDOW_SECONDS
    ]
    _submission_log[client_ip] = recent
    if len(recent) >= _MAX_SUBMISSIONS_PER_WINDOW:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many contact requests. Please wait a few minutes before sending another message.",
        )
    _submission_log[client_ip].append(now)


@router.post("", response_model=ContactSubmitResult, status_code=status.HTTP_201_CREATED)
def submit_contact_message(
    payload: ContactCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    """Validate, store in DB, and notify owner of a new contact message."""
    if payload.website and payload.website.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Spam check failed.",
        )

    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(client_ip)

    record = ContactMessage(
        full_name=payload.full_name,
        email=str(payload.email),
        subject=payload.subject,
        message=payload.message,
        ip_address=client_ip,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    profile = db.query(PersonalInformation).first()
    owner_email = profile.email if profile else ""
    email_sent = send_contact_notification(
        sender_name=record.full_name,
        sender_email=record.email,
        subject=record.subject,
        message_body=record.message,
        recipient_fallback=owner_email,
    )

    return ContactSubmitResult(
        status="success",
        message="Thank you! Your message has been received.",
        email_notification_sent=email_sent,
        data=ContactResponse.model_validate(record),
    )


@router.get("/messages", response_model=List[ContactResponse])
def list_contact_messages(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """List all received contact messages (Admin only)."""
    return (
        db.query(ContactMessage)
        .order_by(ContactMessage.created_at.desc(), ContactMessage.id.desc())
        .all()
    )


@router.patch("/messages/{message_id}/read", response_model=ContactResponse)
def toggle_message_read(
    message_id: int,
    is_read: bool = True,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Mark a contact message as read or unread (Admin only)."""
    msg = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Message not found."
        )
    msg.is_read = is_read
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/messages/{message_id}")
def delete_contact_message(
    message_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Delete a contact message (Admin only)."""
    msg = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not msg:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Message not found."
        )
    db.delete(msg)
    db.commit()
    return {"status": "deleted", "id": message_id}
