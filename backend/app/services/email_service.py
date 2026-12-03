import logging
import smtplib
from email.message import EmailMessage

from app.config import get_settings

logger = logging.getLogger(__name__)


def send_contact_notification(
    sender_name: str,
    sender_email: str,
    subject: str,
    message_body: str,
    recipient_fallback: str = "",
) -> bool:
    """
    Send an email notification to the portfolio owner when SMTP is configured.
    Returns True if sent, False if SMTP is not configured or delivery fails.
    """
    settings = get_settings()
    recipient = settings.CONTACT_NOTIFY_EMAIL or recipient_fallback or settings.SMTP_USER
    if not (
        settings.SMTP_HOST
        and settings.SMTP_USER
        and settings.SMTP_PASSWORD
        and recipient
    ):
        logger.info("SMTP not configured; skipping email notification.")
        return False

    msg = EmailMessage()
    msg["Subject"] = f"[Portfolio Contact] {subject}"
    msg["From"] = settings.SMTP_FROM_EMAIL or settings.SMTP_USER
    msg["To"] = recipient
    msg["Reply-To"] = sender_email
    msg.set_content(
        f"New message received on your Personal Portfolio website:\n\n"
        f"Name: {sender_name}\n"
        f"Email: {sender_email}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message_body}\n"
    )

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            if settings.SMTP_USE_TLS:
                server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as exc:  # pragma: no cover - external SMTP network call
        logger.warning("Failed to send contact email notification: %s", exc)
        return False
