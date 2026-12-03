from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


# --- Auth ---
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=50)
    password: str = Field(..., min_length=4, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    full_name: str
    role: str
    is_active: bool


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# --- Social Links ---
class SocialLinkBase(BaseModel):
    platform: str = Field(..., min_length=1, max_length=60)
    label: str = Field(..., min_length=1, max_length=100)
    url: str = Field(..., min_length=1, max_length=500)
    icon: Optional[str] = Field(default=None, max_length=60)
    display_order: int = 0
    is_visible: bool = True

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        cleaned = value.strip()
        if not (
            cleaned.startswith("https://")
            or cleaned.startswith("http://")
            or cleaned.startswith("mailto:")
        ):
            raise ValueError("URL must start with https://, http://, or mailto:")
        return cleaned


class SocialLinkCreate(SocialLinkBase):
    pass


class SocialLinkUpdate(BaseModel):
    platform: Optional[str] = Field(default=None, min_length=1, max_length=60)
    label: Optional[str] = Field(default=None, min_length=1, max_length=100)
    url: Optional[str] = Field(default=None, min_length=1, max_length=500)
    icon: Optional[str] = Field(default=None, max_length=60)
    display_order: Optional[int] = None
    is_visible: Optional[bool] = None


class SocialLinkResponse(SocialLinkBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Personal Information ---
class PersonalInfoBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    headline: str = Field(..., min_length=2, max_length=255)
    typing_roles: List[str] = Field(default_factory=list)
    short_intro: str = Field(..., min_length=10)
    about_intro: str = Field(..., min_length=10)
    career_objectives: Optional[str] = None
    technical_interests: Optional[str] = None
    professional_goals: Optional[str] = None
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=40)
    location: Optional[str] = Field(default=None, max_length=120)


class PersonalInfoUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    headline: Optional[str] = Field(default=None, min_length=2, max_length=255)
    typing_roles: Optional[List[str]] = None
    short_intro: Optional[str] = Field(default=None, min_length=5)
    about_intro: Optional[str] = Field(default=None, min_length=5)
    career_objectives: Optional[str] = None
    technical_interests: Optional[str] = None
    professional_goals: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(default=None, max_length=40)
    location: Optional[str] = Field(default=None, max_length=120)


class PersonalInfoResponse(PersonalInfoBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    profile_image_url: Optional[str] = None
    resume_url: Optional[str] = None
    resume_filename: Optional[str] = None
    updated_at: datetime
    social_links: List[SocialLinkResponse] = Field(default_factory=list)


# --- Skills ---
class SkillBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field(..., min_length=1, max_length=80)
    proficiency: Optional[int] = Field(default=None, ge=0, le=100)
    display_order: int = 0
    is_featured: bool = True


class SkillCreate(SkillBase):
    pass


class SkillUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    category: Optional[str] = Field(default=None, min_length=1, max_length=80)
    proficiency: Optional[int] = Field(default=None, ge=0, le=100)
    display_order: Optional[int] = None
    is_featured: Optional[bool] = None


class SkillResponse(SkillBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Projects ---
class ProjectBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    short_description: str = Field(..., min_length=10)
    detailed_description: Optional[str] = None
    category: str = Field(..., min_length=2, max_length=80)
    technologies: List[str] = Field(default_factory=list)
    highlights: Optional[List[str]] = Field(default_factory=list)
    image_url: Optional[str] = Field(default=None, max_length=500)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_demo_url: Optional[str] = Field(default=None, max_length=500)
    is_featured: bool = False
    display_order: int = 0


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    short_description: Optional[str] = Field(default=None, min_length=5)
    detailed_description: Optional[str] = None
    category: Optional[str] = Field(default=None, min_length=2, max_length=80)
    technologies: Optional[List[str]] = None
    highlights: Optional[List[str]] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    github_url: Optional[str] = Field(default=None, max_length=500)
    live_demo_url: Optional[str] = Field(default=None, max_length=500)
    is_featured: Optional[bool] = None
    display_order: Optional[int] = None


class ProjectResponse(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    created_at: datetime
    updated_at: datetime


# --- Education ---
class EducationBase(BaseModel):
    institution_name: str = Field(..., min_length=2, max_length=200)
    degree: str = Field(..., min_length=2, max_length=150)
    branch: Optional[str] = Field(default=None, max_length=150)
    start_year: str = Field(..., min_length=2, max_length=20)
    end_year: str = Field(..., min_length=2, max_length=20)
    cgpa: Optional[str] = Field(default=None, max_length=30)
    description: Optional[str] = None
    relevant_coursework: Optional[List[str]] = Field(default_factory=list)
    certifications_note: Optional[str] = None
    display_order: int = 0


class EducationCreate(EducationBase):
    pass


class EducationUpdate(BaseModel):
    institution_name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    degree: Optional[str] = Field(default=None, min_length=2, max_length=150)
    branch: Optional[str] = Field(default=None, max_length=150)
    start_year: Optional[str] = Field(default=None, min_length=2, max_length=20)
    end_year: Optional[str] = Field(default=None, min_length=2, max_length=20)
    cgpa: Optional[str] = Field(default=None, max_length=30)
    description: Optional[str] = None
    relevant_coursework: Optional[List[str]] = None
    certifications_note: Optional[str] = None
    display_order: Optional[int] = None


class EducationResponse(EducationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Certifications ---
class CertificationBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    issuer: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=80)
    issue_date: Optional[str] = Field(default=None, max_length=40)
    credential_id: Optional[str] = Field(default=None, max_length=120)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    file_url: Optional[str] = Field(default=None, max_length=500)
    file_type: Optional[str] = Field(default=None, max_length=20)
    description: Optional[str] = None
    display_order: int = 0


class CertificationCreate(CertificationBase):
    pass


class CertificationUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    issuer: Optional[str] = Field(default=None, min_length=2, max_length=150)
    category: Optional[str] = Field(default=None, min_length=2, max_length=80)
    issue_date: Optional[str] = Field(default=None, max_length=40)
    credential_id: Optional[str] = Field(default=None, max_length=120)
    credential_url: Optional[str] = Field(default=None, max_length=500)
    file_url: Optional[str] = Field(default=None, max_length=500)
    file_type: Optional[str] = Field(default=None, max_length=20)
    description: Optional[str] = None
    display_order: Optional[int] = None


class CertificationResponse(CertificationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Experience ---
class ExperienceBase(BaseModel):
    company_name: str = Field(..., min_length=2, max_length=180)
    role: str = Field(..., min_length=2, max_length=150)
    employment_type: str = Field(default="Internship", max_length=60)
    start_date: str = Field(..., min_length=2, max_length=40)
    end_date: Optional[str] = Field(default=None, max_length=40)
    is_current: bool = False
    location: Optional[str] = Field(default=None, max_length=120)
    description: str = Field(..., min_length=10)
    skills_learned: Optional[List[str]] = Field(default_factory=list)
    certificate_url: Optional[str] = Field(default=None, max_length=500)
    display_order: int = 0


class ExperienceCreate(ExperienceBase):
    pass


class ExperienceUpdate(BaseModel):
    company_name: Optional[str] = Field(default=None, min_length=2, max_length=180)
    role: Optional[str] = Field(default=None, min_length=2, max_length=150)
    employment_type: Optional[str] = Field(default=None, max_length=60)
    start_date: Optional[str] = Field(default=None, min_length=2, max_length=40)
    end_date: Optional[str] = Field(default=None, max_length=40)
    is_current: Optional[bool] = None
    location: Optional[str] = Field(default=None, max_length=120)
    description: Optional[str] = Field(default=None, min_length=5)
    skills_learned: Optional[List[str]] = None
    certificate_url: Optional[str] = Field(default=None, max_length=500)
    display_order: Optional[int] = None


class ExperienceResponse(ExperienceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


# --- Contact Messages ---
class ContactCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=10, max_length=5000)
    website: Optional[str] = Field(default="", max_length=200)  # Honeypot anti-spam

    @field_validator("full_name", "subject", "message")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank or whitespace only.")
        return cleaned


class ContactResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    subject: str
    message: str
    is_read: bool
    created_at: datetime


class ContactSubmitResult(BaseModel):
    status: str
    message: str
    email_notification_sent: bool
    data: ContactResponse


# --- Analytics & Resume ---
class VisitTrackRequest(BaseModel):
    page_path: str = Field(default="/", max_length=255)
    referrer: Optional[str] = Field(default=None, max_length=500)


class DashboardSummaryResponse(BaseModel):
    total_visitors: int
    unique_visitors: int
    total_projects: int
    total_contact_messages: int
    unread_messages: int
    total_certifications: int
    total_skills: int
    recent_messages: List[ContactResponse]
    top_pages: List[dict]


class ResumeSummaryResponse(BaseModel):
    has_pdf: bool
    resume_url: Optional[str] = None
    resume_filename: Optional[str] = None
    profile: PersonalInfoResponse
    skills: List[SkillResponse]
    education: List[EducationResponse]
    projects: List[ProjectResponse]
    experiences: List[ExperienceResponse]
    certifications: List[CertificationResponse]
