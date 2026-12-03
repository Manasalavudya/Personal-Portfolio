import io
import os
import tempfile
from pathlib import Path

from PIL import Image

# Configure isolated test environment before importing app modules
_TEST_ROOT = Path(tempfile.mkdtemp(prefix="portfolio_test_"))
os.environ["DATABASE_URL"] = f"sqlite:///{(_TEST_ROOT / 'test_portfolio.db').as_posix()}"
os.environ["UPLOAD_DIR"] = str(_TEST_ROOT / "uploads")
os.environ["SECRET_KEY"] = "test-secret-key-at-least-32-characters-long"
os.environ["ADMIN_USERNAME"] = "testadmin"
os.environ["ADMIN_PASSWORD"] = "TestAdminPass!2026"
os.environ["ADMIN_EMAIL"] = "testadmin@example.com"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402

get_settings.cache_clear()

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def _login_headers(client: TestClient) -> dict:
    res = client.post(
        "/api/auth/login",
        json={"username": "testadmin", "password": "TestAdminPass!2026"},
    )
    assert res.status_code == 200, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_and_seed_profile(client: TestClient):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"

    profile = client.get("/api/profile")
    assert profile.status_code == 200
    data = profile.json()
    assert data["full_name"] == "[YOUR NAME]"
    assert "Python Developer" in data["typing_roles"]
    assert len(data["social_links"]) >= 2


def test_auth_login_me_and_protection(client: TestClient):
    bad = client.post(
        "/api/auth/login", json={"username": "testadmin", "password": "wrong"}
    )
    assert bad.status_code == 401

    unauth = client.put("/api/profile", json={"full_name": "Hacker"})
    assert unauth.status_code == 401

    headers = _login_headers(client)
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["username"] == "testadmin"


def test_skills_proficiency_unconfigured_by_default_and_crud(client: TestClient):
    res = client.get("/api/skills")
    assert res.status_code == 200
    skills = res.json()
    assert len(skills) >= 20
    # Verify requirement: do not invent proficiency levels
    assert all(s["proficiency"] is None for s in skills)

    headers = _login_headers(client)
    created = client.post(
        "/api/skills",
        json={"name": "Docker", "category": "Developer Tools", "proficiency": 82},
        headers=headers,
    )
    assert created.status_code == 201
    skill_id = created.json()["id"]
    assert created.json()["proficiency"] == 82

    updated = client.put(
        f"/api/skills/{skill_id}",
        json={"proficiency": 90},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["proficiency"] == 90

    deleted = client.delete(f"/api/skills/{skill_id}", headers=headers)
    assert deleted.status_code == 200


def test_projects_filtering_and_crud(client: TestClient):
    all_projects = client.get("/api/projects").json()
    assert len(all_projects) == 4
    assert any("VESTORA" in p["title"] for p in all_projects)

    filtered = client.get("/api/projects", params={"technology": "FastAPI"}).json()
    assert len(filtered) >= 2

    headers = _login_headers(client)
    created = client.post(
        "/api/projects",
        json={
            "title": "Test Portfolio Project",
            "short_description": "Automated integration test project entry.",
            "category": "Full Stack",
            "technologies": ["Python", "React.js"],
            "highlights": ["FastAPI backend"],
        },
        headers=headers,
    )
    assert created.status_code == 201
    pid = created.json()["id"]

    fetched = client.get(f"/api/projects/{pid}")
    assert fetched.status_code == 200
    assert fetched.json()["title"] == "Test Portfolio Project"

    updated = client.put(
        f"/api/projects/{pid}",
        json={"title": "Updated Test Project"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Updated Test Project"

    deleted = client.delete(f"/api/projects/{pid}", headers=headers)
    assert deleted.status_code == 200


def test_resume_download_and_upload_validation(client: TestClient):
    # Default seeded sample resume should download
    dl = client.get("/api/resume")
    assert dl.status_code == 200
    assert dl.headers["content-type"] == "application/pdf"
    assert dl.content.startswith(b"%PDF-")

    headers = _login_headers(client)
    # Reject invalid non-PDF file
    bad_upload = client.post(
        "/api/resume/upload",
        files={"file": ("malware.txt", b"not a pdf", "text/plain")},
        headers=headers,
    )
    assert bad_upload.status_code == 400

    # Accept valid PDF
    valid_pdf = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n"
    ok_upload = client.post(
        "/api/resume/upload",
        files={"file": ("My_Resume.pdf", valid_pdf, "application/pdf")},
        headers=headers,
    )
    assert ok_upload.status_code == 200
    assert ok_upload.json()["resume_filename"] == "My_Resume.pdf"

    dl_new = client.get("/api/resume")
    assert dl_new.status_code == 200
    assert dl_new.content == valid_pdf


def test_profile_image_and_certificate_upload(client: TestClient):
    headers = _login_headers(client)
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color=(37, 99, 235)).save(buf, format="PNG")
    buf.seek(0)

    img_res = client.post(
        "/api/profile/upload-image",
        files={"file": ("avatar.png", buf.getvalue(), "image/png")},
        headers=headers,
    )
    assert img_res.status_code == 200
    assert img_res.json()["profile_image_url"].startswith("/uploads/profile/")

    cert_res = client.post(
        "/api/certifications/with-file",
        data={
            "title": "AWS Cloud Practitioner",
            "issuer": "AWS",
            "category": "Online Learning",
            "issue_date": "2026",
        },
        files={"file": ("cert.png", buf.getvalue(), "image/png")},
        headers=headers,
    )
    assert cert_res.status_code == 201
    cert_data = cert_res.json()
    assert cert_data["file_type"] == "image"
    assert cert_data["file_url"].startswith("/uploads/certificates/")

    del_cert = client.delete(f"/api/certifications/{cert_data['id']}", headers=headers)
    assert del_cert.status_code == 200


def test_contact_validation_and_analytics_dashboard(client: TestClient):
    # Invalid email rejected
    bad_email = client.post(
        "/api/contact",
        json={
            "full_name": "Recruiter",
            "email": "not-an-email",
            "subject": "Hello",
            "message": "This is a test message body.",
        },
    )
    assert bad_email.status_code == 422

    # Honeypot spam rejected
    spam = client.post(
        "/api/contact",
        json={
            "full_name": "Bot",
            "email": "bot@example.com",
            "subject": "Spam",
            "message": "Buy something now from our bot.",
            "website": "http://spam.example.com",
        },
    )
    assert spam.status_code == 400

    # Valid contact message
    ok = client.post(
        "/api/contact",
        json={
            "full_name": "Jane Recruiter",
            "email": "jane@techcorp.com",
            "subject": "Backend Engineer Interview",
            "message": "We liked your FastAPI and ML portfolio projects!",
        },
    )
    assert ok.status_code == 201
    msg_id = ok.json()["data"]["id"]

    # Track visit
    visit = client.post("/api/analytics/visit", json={"page_path": "/projects"})
    assert visit.status_code == 201

    headers = _login_headers(client)
    summary = client.get("/api/analytics/dashboard", headers=headers)
    assert summary.status_code == 200
    sdata = summary.json()
    assert sdata["total_visitors"] >= 1
    assert sdata["total_contact_messages"] >= 1
    assert sdata["total_projects"] == 4

    # Mark read & delete contact message
    mark_read = client.patch(
        f"/api/contact/messages/{msg_id}/read", params={"is_read": True}, headers=headers
    )
    assert mark_read.status_code == 200
    assert mark_read.json()["is_read"] is True

    del_msg = client.delete(f"/api/contact/messages/{msg_id}", headers=headers)
    assert del_msg.status_code == 200


def test_education_experience_and_openapi_docs(client: TestClient):
    headers = _login_headers(client)

    # Education CRUD
    edu_res = client.post(
        "/api/education",
        json={
            "institution_name": "Test Engineering Institute",
            "degree": "B.Tech",
            "branch": "CSE (AI & ML)",
            "start_year": "2022",
            "end_year": "2026",
            "cgpa": "9.1",
            "relevant_coursework": ["Machine Learning", "DBMS"],
        },
        headers=headers,
    )
    assert edu_res.status_code == 201
    edu_id = edu_res.json()["id"]
    assert client.get("/api/education").status_code == 200
    assert (
        client.put(
            f"/api/education/{edu_id}", json={"cgpa": "9.2"}, headers=headers
        ).json()["cgpa"]
        == "9.2"
    )
    assert client.delete(f"/api/education/{edu_id}", headers=headers).status_code == 200

    # Experience CRUD
    exp_res = client.post(
        "/api/experiences",
        json={
            "company_name": "AI Labs",
            "role": "Backend Intern",
            "start_date": "Jan 2026",
            "end_date": "Mar 2026",
            "description": "Built FastAPI services and ML pipelines.",
            "skills_learned": ["Python", "FastAPI"],
        },
        headers=headers,
    )
    assert exp_res.status_code == 201
    exp_id = exp_res.json()["id"]
    assert client.get("/api/experiences").status_code == 200
    assert client.delete(f"/api/experiences/{exp_id}", headers=headers).status_code == 200

    # OpenAPI / Swagger UI reachable
    docs_res = client.get("/docs")
    assert docs_res.status_code == 200
    openapi_res = client.get("/openapi.json")
    assert openapi_res.status_code == 200
    assert "/api/auth/login" in openapi_res.json()["paths"]

