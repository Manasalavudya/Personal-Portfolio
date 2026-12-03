import hashlib
import io
import time
import uuid
from pathlib import Path
from typing import Optional, Tuple

import requests
from fastapi import HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError

from app.config import get_settings

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CERT_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}
ALLOWED_PDF_EXTENSIONS = {".pdf"}


def _ensure_upload_subdir(subdir: str) -> Path:
    settings = get_settings()
    target = settings.UPLOAD_DIR / subdir
    target.mkdir(parents=True, exist_ok=True)
    return target


def _validate_image_bytes(content: bytes) -> str:
    try:
        with Image.open(io.BytesIO(content)) as img:
            img.verify()
            fmt = (img.format or "").lower()
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or corrupted image file.",
        ) from exc

    if fmt not in {"jpeg", "png", "webp"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, PNG, and WEBP image formats are supported.",
        )
    return "jpg" if fmt == "jpeg" else fmt


def _validate_pdf_bytes(content: bytes) -> None:
    if not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid PDF file. File header must start with %PDF-.",
        )


def _cloudinary_enabled() -> bool:
    settings = get_settings()
    return bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )


def _upload_to_cloudinary(
    content: bytes, folder: str, resource_type: str, filename: str
) -> Optional[str]:
    """Upload file bytes to Cloudinary using signed REST upload if configured."""
    settings = get_settings()
    if not _cloudinary_enabled():
        return None

    timestamp = int(time.time())
    public_id = f"{Path(filename).stem}_{uuid.uuid4().hex[:8]}"
    params_to_sign = (
        f"folder=portfolio/{folder}&public_id={public_id}"
        f"&timestamp={timestamp}{settings.CLOUDINARY_API_SECRET}"
    )
    signature = hashlib.sha1(params_to_sign.encode("utf-8")).hexdigest()

    url = (
        f"https://api.cloudinary.com/v1_1/"
        f"{settings.CLOUDINARY_CLOUD_NAME}/{resource_type}/upload"
    )
    response = requests.post(
        url,
        data={
            "api_key": settings.CLOUDINARY_API_KEY,
            "timestamp": str(timestamp),
            "folder": f"portfolio/{folder}",
            "public_id": public_id,
            "signature": signature,
        },
        files={"file": (filename, content)},
        timeout=20,
    )
    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Cloud file upload failed.",
        )
    return response.json().get("secure_url")


async def save_image_upload(file: UploadFile, subdir: str) -> str:
    """Validate and save an uploaded image file, returning its public URL."""
    settings = get_settings()
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Missing filename."
        )

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image extension. Allowed: .jpg, .jpeg, .png, .webp",
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty."
        )
    if len(content) > settings.MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image exceeds max size of {settings.MAX_IMAGE_SIZE_BYTES // (1024 * 1024)} MB.",
        )

    normalized_ext = _validate_image_bytes(content)
    safe_name = f"{uuid.uuid4().hex}.{normalized_ext}"

    cloud_url = _upload_to_cloudinary(content, subdir, "image", safe_name)
    if cloud_url:
        return cloud_url

    target_dir = _ensure_upload_subdir(subdir)
    destination = target_dir / safe_name
    destination.write_bytes(content)
    return f"/uploads/{subdir}/{safe_name}"


async def save_pdf_upload(file: UploadFile, subdir: str = "resume") -> Tuple[str, str]:
    """Validate and save an uploaded PDF file, returning (url, original_filename)."""
    settings = get_settings()
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Missing filename."
        )

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_PDF_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are accepted for resume upload.",
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded PDF is empty."
        )
    if len(content) > settings.MAX_PDF_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"PDF exceeds max size of {settings.MAX_PDF_SIZE_BYTES // (1024 * 1024)} MB.",
        )

    _validate_pdf_bytes(content)
    safe_name = f"resume_{uuid.uuid4().hex[:12]}.pdf"

    cloud_url = _upload_to_cloudinary(content, subdir, "raw", safe_name)
    if cloud_url:
        return cloud_url, Path(file.filename).name

    target_dir = _ensure_upload_subdir(subdir)
    destination = target_dir / safe_name
    destination.write_bytes(content)
    return f"/uploads/{subdir}/{safe_name}", Path(file.filename).name


async def save_certificate_upload(
    file: UploadFile, subdir: str = "certificates"
) -> Tuple[str, str]:
    """Validate and save a certificate (image or PDF), returning (url, file_type)."""
    settings = get_settings()
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Missing filename."
        )

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_CERT_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Certificate file must be JPG, PNG, WEBP, or PDF.",
        )

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty."
        )

    if ext == ".pdf":
        if len(content) > settings.MAX_PDF_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail="Certificate PDF exceeds max allowed size.",
            )
        _validate_pdf_bytes(content)
        safe_name = f"cert_{uuid.uuid4().hex[:12]}.pdf"
        cloud_url = _upload_to_cloudinary(content, subdir, "raw", safe_name)
        if cloud_url:
            return cloud_url, "pdf"
        target_dir = _ensure_upload_subdir(subdir)
        (target_dir / safe_name).write_bytes(content)
        return f"/uploads/{subdir}/{safe_name}", "pdf"

    if len(content) > settings.MAX_IMAGE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Certificate image exceeds max allowed size.",
        )
    normalized_ext = _validate_image_bytes(content)
    safe_name = f"cert_{uuid.uuid4().hex[:12]}.{normalized_ext}"
    cloud_url = _upload_to_cloudinary(content, subdir, "image", safe_name)
    if cloud_url:
        return cloud_url, "image"
    target_dir = _ensure_upload_subdir(subdir)
    (target_dir / safe_name).write_bytes(content)
    return f"/uploads/{subdir}/{safe_name}", "image"


def resolve_local_upload_path(file_url: str) -> Optional[Path]:
    """Safely map a /uploads/... URL back to a local path inside UPLOAD_DIR."""
    if not file_url or not file_url.startswith("/uploads/"):
        return None
    settings = get_settings()
    relative = file_url.removeprefix("/uploads/").lstrip("/")
    candidate = (settings.UPLOAD_DIR / relative).resolve()
    upload_root = settings.UPLOAD_DIR.resolve()
    if upload_root not in candidate.parents and candidate != upload_root:
        return None
    return candidate
