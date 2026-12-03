from pathlib import Path

from reportlab.lib.pagesizes import LETTER
from reportlab.pdfgen import canvas

from app.config import get_settings


def ensure_default_resume_pdf() -> tuple[str, str]:
    """
    Generate a clean editable sample Resume PDF if none exists yet so the
    Download Resume endpoint works immediately out of the box.
    """
    settings = get_settings()
    resume_dir = settings.UPLOAD_DIR / "resume"
    resume_dir.mkdir(parents=True, exist_ok=True)
    filename = "Sample_Portfolio_Resume.pdf"
    file_path = resume_dir / filename

    if not file_path.exists():
        _write_sample_pdf(file_path)

    return f"/uploads/resume/{filename}", filename


def _write_sample_pdf(target: Path) -> None:
    c = canvas.Canvas(str(target), pagesize=LETTER)
    width, height = LETTER

    y = height - 60
    c.setFont("Helvetica-Bold", 20)
    c.drawString(54, y, "[YOUR NAME] - Sample Portfolio Resume")

    y -= 22
    c.setFont("Helvetica", 11)
    c.drawString(
        54,
        y,
        "AI/ML Engineer | Python Developer | Full Stack Web Developer",
    )

    y -= 18
    c.setFont("Helvetica", 10)
    c.drawString(
        54,
        y,
        "Email: your.email@example.com | Location: [Your City, Country] | Replace via Admin Dashboard",
    )

    y -= 28
    c.setFont("Helvetica-Bold", 13)
    c.drawString(54, y, "PROFESSIONAL SUMMARY")
    y -= 16
    c.setFont("Helvetica", 10)
    c.drawString(
        54,
        y,
        "Aspiring AI/ML Engineer and Full Stack Python Developer building production web apps with",
    )
    y -= 14
    c.drawString(
        54,
        y,
        "FastAPI, React.js, SQLAlchemy, MySQL, Scikit-learn, and TensorFlow.",
    )

    y -= 26
    c.setFont("Helvetica-Bold", 13)
    c.drawString(54, y, "FEATURED PROJECTS (EDITABLE SAMPLES)")
    projects = [
        "1. VESTORA - AI-Powered E-commerce Website (FastAPI, React, MySQL, AI Verification)",
        "2. Student Pass/Fail Prediction System (Python, Neural Networks, FastAPI)",
        "3. AI-Powered Soldier Risk Detection System (Python, Random Forest, Alert Engine)",
        "4. Customer Churn Prediction (Python, Scikit-learn, Analytics Dashboard)",
    ]
    c.setFont("Helvetica", 10)
    for item in projects:
        y -= 15
        c.drawString(62, y, item)

    y -= 26
    c.setFont("Helvetica-Bold", 13)
    c.drawString(54, y, "NOTE TO PORTFOLIO OWNER")
    y -= 16
    c.setFont("Helvetica", 10)
    c.drawString(
        54,
        y,
        "Log into the Admin Dashboard (/admin/login) and upload your real PDF resume to replace this file.",
    )

    c.showPage()
    c.save()
