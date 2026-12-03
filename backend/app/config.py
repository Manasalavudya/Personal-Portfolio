import os
from functools import lru_cache
from pathlib import Path
from typing import List

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Application settings loaded from environment variables."""

    def __init__(self) -> None:
        self.APP_NAME: str = os.getenv("APP_NAME", "Personal Portfolio API")
        self.ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        self.DEBUG: bool = os.getenv("DEBUG", "true").lower() in ("1", "true", "yes")
        self.SECRET_KEY: str = os.getenv(
            "SECRET_KEY", "dev-only-change-in-production-min-32-chars-secret"
        )
        self.ALGORITHM: str = "HS256"
        self.ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
            os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "720")
        )

        self.DATABASE_URL: str = os.getenv(
            "DATABASE_URL",
            "mysql+mysqlconnector://root:password@localhost:3306/personal_portfolio",
        )

        self.ADMIN_USERNAME: str = os.getenv("ADMIN_USERNAME", "admin")
        self.ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@example.com")
        self.ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "ChangeMeNow!123")
        self.ADMIN_FULL_NAME: str = os.getenv("ADMIN_FULL_NAME", "Portfolio Owner")

        raw_origins = os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        )
        self.CORS_ORIGINS: List[str] = [
            origin.strip().rstrip("/")
            for origin in raw_origins.split(",")
            if origin.strip()
        ]

        upload_dir = os.getenv("UPLOAD_DIR", "uploads")
        upload_path = Path(upload_dir)
        self.UPLOAD_DIR: Path = (
            upload_path if upload_path.is_absolute() else (BASE_DIR / upload_path)
        )
        self.MAX_IMAGE_SIZE_BYTES: int = (
            int(os.getenv("MAX_IMAGE_SIZE_MB", "5")) * 1024 * 1024
        )
        self.MAX_PDF_SIZE_BYTES: int = (
            int(os.getenv("MAX_PDF_SIZE_MB", "10")) * 1024 * 1024
        )

        # SMTP settings (optional)
        self.SMTP_HOST: str = os.getenv("SMTP_HOST", "")
        self.SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
        self.SMTP_USER: str = os.getenv("SMTP_USER", "")
        self.SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
        self.SMTP_FROM_EMAIL: str = os.getenv("SMTP_FROM_EMAIL", self.SMTP_USER)
        self.CONTACT_NOTIFY_EMAIL: str = os.getenv("CONTACT_NOTIFY_EMAIL", "")
        self.SMTP_USE_TLS: bool = os.getenv("SMTP_USE_TLS", "true").lower() in (
            "1",
            "true",
            "yes",
        )

        # Optional Cloudinary settings
        self.CLOUDINARY_CLOUD_NAME: str = os.getenv("CLOUDINARY_CLOUD_NAME", "")
        self.CLOUDINARY_API_KEY: str = os.getenv("CLOUDINARY_API_KEY", "")
        self.CLOUDINARY_API_SECRET: str = os.getenv("CLOUDINARY_API_SECRET", "")


@lru_cache()
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
