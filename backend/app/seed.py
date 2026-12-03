from pathlib import Path
from typing import Tuple

from PIL import Image, ImageDraw
from sqlalchemy.orm import Session

from app.auth import hash_password
from app.config import get_settings
from app.models.portfolio import (
    Certification,
    Education,
    Experience,
    PersonalInformation,
    Project,
    Skill,
    SocialLink,
    User,
)
from app.services.resume_pdf_service import ensure_default_resume_pdf


def _generate_gradient_image(
    target: Path,
    size: Tuple[int, int],
    color_start: Tuple[int, int, int],
    color_end: Tuple[int, int, int],
    label: str,
) -> None:
    """Create a clean placeholder PNG image if it does not already exist."""
    if target.exists():
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    width, height = size
    img = Image.new("RGB", (width, height))
    draw = ImageDraw.Draw(img)
    for y in range(height):
        ratio = y / max(height - 1, 1)
        r = int(color_start[0] * (1 - ratio) + color_end[0] * ratio)
        g = int(color_start[1] * (1 - ratio) + color_end[1] * ratio)
        b = int(color_start[2] * (1 - ratio) + color_end[2] * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Subtle geometric accent rings
    draw.ellipse(
        [width - 220, -60, width + 60, 220],
        outline=(255, 255, 255),
        width=2,
    )
    draw.ellipse(
        [-80, height - 180, 180, height + 80],
        outline=(226, 232, 240),
        width=2,
    )
    draw.text((36, height // 2 - 12), label, fill=(255, 255, 255))
    img.save(target, format="PNG")


def seed_database(db: Session) -> None:
    """
    Seed initial editable portfolio data idempotently.
    Skill proficiencies are intentionally left NULL so the portfolio owner can
    configure real values from the Admin Dashboard without invented numbers.
    """
    settings = get_settings()

    # 1. Admin User
    admin = db.query(User).filter(User.role == "admin").first()
    if not admin:
        admin = User(
            username=settings.ADMIN_USERNAME,
            email=settings.ADMIN_EMAIL,
            hashed_password=hash_password(settings.ADMIN_PASSWORD),
            full_name=settings.ADMIN_FULL_NAME,
            role="admin",
            is_active=True,
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

    # Generate placeholder cover assets & default sample resume PDF
    _generate_gradient_image(
        settings.UPLOAD_DIR / "profile" / "avatar_placeholder.png",
        (480, 480),
        (30, 64, 175),
        (15, 23, 42),
        "[YOUR PHOTO] - Upload in Admin",
    )
    project_assets = {
        "vestora": (
            "vestora_cover.png",
            (79, 70, 229),
            (15, 23, 42),
            "VESTORA | AI E-Commerce Platform",
        ),
        "student": (
            "student_prediction_cover.png",
            (14, 116, 144),
            (15, 23, 42),
            "Student Pass/Fail Prediction System",
        ),
        "soldier": (
            "soldier_risk_cover.png",
            (185, 28, 28),
            (17, 24, 39),
            "AI Soldier Risk Detection System",
        ),
        "churn": (
            "customer_churn_cover.png",
            (5, 150, 105),
            (15, 23, 42),
            "Customer Churn Prediction Analytics",
        ),
    }
    for filename, c1, c2, text in project_assets.values():
        _generate_gradient_image(
            settings.UPLOAD_DIR / "projects" / filename,
            (900, 520),
            c1,
            c2,
            text,
        )

    resume_url, resume_filename = ensure_default_resume_pdf()

    # 2. Personal Information
    if not db.query(PersonalInformation).first():
        profile = PersonalInformation(
            user_id=admin.id,
            full_name="[YOUR NAME]",
            headline="AI/ML Engineer | Python Developer | Full Stack Developer",
            typing_roles=[
                "Python Developer",
                "AI/ML Engineer",
                "Full Stack Developer",
                "Problem Solver",
            ],
            short_intro=(
                "Aspiring AI/ML Engineer and Full Stack Python Developer passionate about "
                "building intelligent machine learning systems, scalable FastAPI backends, "
                "and responsive React web applications. [Replace with your personal tagline]"
            ),
            about_intro=(
                "Hello! I am [YOUR NAME], a Computer Science & Engineering graduate specializing "
                "in Artificial Intelligence, Machine Learning, and Full Stack Python Development. "
                "I enjoy turning complex data and real-world challenges into reliable, user-centric "
                "software products using FastAPI, React.js, SQLAlchemy, MySQL, and modern ML frameworks. "
                "[Edit this introduction in the Admin Dashboard]"
            ),
            career_objectives=(
                "Seeking a Software Engineer / Python Full Stack / AI-ML Developer role where I can "
                "design production-grade APIs, deploy machine learning models, and contribute to "
                "high-impact engineering teams."
            ),
            technical_interests=(
                "Machine Learning Systems, Natural Language Processing, Computer Vision, "
                "Distributed Backend Architecture, RESTful Microservices, and Modern Web UI/UX."
            ),
            professional_goals=(
                "Master end-to-end MLOps pipelines, build scalable cloud-native Python applications, "
                "and contribute to open-source AI tooling."
            ),
            email="your.email@example.com",
            phone="+91-00000-00000 [Placeholder]",
            location="[Your City, Country]",
            profile_image_url="/uploads/profile/avatar_placeholder.png",
            resume_url=resume_url,
            resume_filename=resume_filename,
        )
        db.add(profile)
        db.commit()

    # 3. Social Links
    if not db.query(SocialLink).first():
        social_entries = [
            SocialLink(
                user_id=admin.id,
                platform="GitHub",
                label="GitHub Profile",
                url="https://github.com/your-username",
                icon="github",
                display_order=1,
                is_visible=True,
            ),
            SocialLink(
                user_id=admin.id,
                platform="LinkedIn",
                label="LinkedIn Profile",
                url="https://linkedin.com/in/your-profile",
                icon="linkedin",
                display_order=2,
                is_visible=True,
            ),
            SocialLink(
                user_id=admin.id,
                platform="LeetCode",
                label="LeetCode / Coding Profile",
                url="https://leetcode.com/u/your-username",
                icon="code",
                display_order=3,
                is_visible=True,
            ),
        ]
        db.add_all(social_entries)
        db.commit()

    # 4. Technical Skills (Proficiency intentionally NULL until configured by owner)
    if not db.query(Skill).first():
        skill_groups = [
            ("Programming Languages", ["Python", "Java", "SQL", "JavaScript"]),
            ("Frontend", ["HTML", "CSS", "React.js", "Tailwind CSS"]),
            ("Backend", ["Python", "FastAPI", "REST API", "SQLAlchemy"]),
            ("Database", ["MySQL", "SQLite"]),
            (
                "AI/ML",
                [
                    "Machine Learning",
                    "Deep Learning",
                    "Pandas",
                    "NumPy",
                    "Scikit-learn",
                    "TensorFlow",
                ],
            ),
            (
                "Developer Tools",
                ["Git", "GitHub", "VS Code", "Postman", "Jupyter Notebook"],
            ),
        ]
        skills_to_add = []
        for category, items in skill_groups:
            for idx, name in enumerate(items, start=1):
                skills_to_add.append(
                    Skill(
                        user_id=admin.id,
                        name=name,
                        category=category,
                        proficiency=None,
                        display_order=idx,
                        is_featured=True,
                    )
                )
        db.add_all(skills_to_add)
        db.commit()

    # 5. Projects (4 Editable Sample Projects)
    if not db.query(Project).first():
        sample_projects = [
            Project(
                user_id=admin.id,
                title="VESTORA – AI-Powered E-commerce Website",
                slug="vestora-ai-powered-ecommerce-website",
                short_description=(
                    "Full-stack e-commerce platform featuring product management, a dedicated "
                    "seller dashboard, shopping cart, JWT user authentication, and AI-based "
                    "product return verification. [Sample Project - Update URLs in Admin]"
                ),
                detailed_description=(
                    "VESTORA is an end-to-end AI-assisted e-commerce application engineered to "
                    "streamline online retail workflows and minimize fraudulent product returns. "
                    "It provides customer storefronts, persistent cart management, multi-role "
                    "seller dashboards for catalog inventory control, and an automated computer-vision "
                    "verification pipeline that inspects returned product images before refund approval."
                ),
                category="Full Stack & AI",
                technologies=[
                    "Python",
                    "FastAPI",
                    "React.js",
                    "Tailwind CSS",
                    "MySQL",
                    "SQLAlchemy",
                    "TensorFlow",
                ],
                highlights=[
                    "Full-stack e-commerce workflow with JWT authentication and role-based access",
                    "Dedicated Seller Dashboard for CRUD product & order management",
                    "Shopping cart, checkout flow, and order history tracking",
                    "AI-based product return verification module for automated quality checks",
                ],
                image_url="/uploads/projects/vestora_cover.png",
                github_url="https://github.com/your-username/vestora",
                live_demo_url="https://your-vestora-demo.example.com",
                is_featured=True,
                display_order=1,
            ),
            Project(
                user_id=admin.id,
                title="Student Pass/Fail Prediction System",
                slug="student-pass-fail-prediction-system",
                short_description=(
                    "Predictive academic analytics system powered by Python, Machine Learning, "
                    "and Neural Networks, deployed behind a FastAPI REST service for real-time "
                    "student outcome inference. [Sample Project - Update URLs in Admin]"
                ),
                detailed_description=(
                    "Designed and trained supervised Machine Learning and Neural Network classifiers "
                    "on academic attendance, internal assessment, and study engagement features to "
                    "identify at-risk students early. Deployed the trained model via a FastAPI "
                    "inference endpoint with input validation and prediction confidence scores."
                ),
                category="AI / Machine Learning",
                technologies=[
                    "Python",
                    "Machine Learning",
                    "Neural Networks",
                    "FastAPI",
                    "Scikit-learn",
                    "TensorFlow",
                    "Pandas",
                ],
                highlights=[
                    "Exploratory data analysis and feature preprocessing with Pandas & NumPy",
                    "Neural Network and baseline ML model benchmarking",
                    "Production-ready FastAPI prediction API with Pydantic schema validation",
                    "Real-time inference support for early academic intervention",
                ],
                image_url="/uploads/projects/student_prediction_cover.png",
                github_url="https://github.com/your-username/student-pass-fail-prediction",
                live_demo_url="https://your-student-ml-demo.example.com",
                is_featured=True,
                display_order=2,
            ),
            Project(
                user_id=admin.id,
                title="AI-Powered Soldier Risk Detection System",
                slug="ai-powered-soldier-risk-detection-system",
                short_description=(
                    "Intelligent safety monitoring and risk classification system using Python "
                    "and Random Forest to assess field telemetry and trigger emergency alerts. "
                    "[Sample Project - Update URLs in Admin]"
                ),
                detailed_description=(
                    "Built a real-time risk classification pipeline utilizing Random Forest "
                    "ensemble learning to evaluate environmental and physiological telemetry metrics. "
                    "When high-risk thresholds or anomalous patterns are detected, the system "
                    "dispatches immediate emergency alert notifications to command dashboards."
                ),
                category="AI / Safety Systems",
                technologies=[
                    "Python",
                    "Random Forest",
                    "Scikit-learn",
                    "Pandas",
                    "NumPy",
                    "FastAPI",
                ],
                highlights=[
                    "Random Forest classifier tuned for high recall on critical risk states",
                    "Automated risk scoring and severity classification",
                    "Instant emergency alert triggering mechanism on high-risk detections",
                    "Modular Python architecture ready for sensor stream integration",
                ],
                image_url="/uploads/projects/soldier_risk_cover.png",
                github_url="https://github.com/your-username/soldier-risk-detection",
                live_demo_url="",
                is_featured=True,
                display_order=3,
            ),
            Project(
                user_id=admin.id,
                title="Customer Churn Prediction",
                slug="customer-churn-prediction",
                short_description=(
                    "End-to-end customer retention analytics project featuring Python data "
                    "analysis, ML churn probability modeling, and an interactive prediction "
                    "dashboard. [Sample Project - Update URLs in Admin]"
                ),
                detailed_description=(
                    "Performed comprehensive customer behavior analysis, feature engineering, "
                    "and class imbalance handling to predict subscription churn likelihood. "
                    "Delivered an interactive prediction dashboard that visualizes key churn "
                    "drivers and enables retention teams to simulate customer risk profiles."
                ),
                category="Data Science & ML",
                technologies=[
                    "Python",
                    "Machine Learning",
                    "Pandas",
                    "NumPy",
                    "Scikit-learn",
                    "FastAPI",
                ],
                highlights=[
                    "Detailed churn cohort analysis and feature importance visualization",
                    "Cross-validated Scikit-learn classification models",
                    "Interactive prediction dashboard for single and batch customer scoring",
                    "Actionable retention insights for business stakeholders",
                ],
                image_url="/uploads/projects/customer_churn_cover.png",
                github_url="https://github.com/your-username/customer-churn-prediction",
                live_demo_url="",
                is_featured=False,
                display_order=4,
            ),
        ]
        db.add_all(sample_projects)
        db.commit()

    # 6. Education
    if not db.query(Education).first():
        edu_entries = [
            Education(
                user_id=admin.id,
                institution_name="[Your College / University Name]",
                degree="Bachelor of Technology (B.Tech)",
                branch="Computer Science & Engineering (AI & ML Specialization)",
                start_year="2022",
                end_year="2026 [Placeholder]",
                cgpa="[Your CGPA e.g. 8.7 / 10]",
                description=(
                    "Undergraduate coursework focused on software engineering, data structures, "
                    "machine learning, database systems, and full-stack web development."
                ),
                relevant_coursework=[
                    "Data Structures & Algorithms",
                    "Database Management Systems (MySQL)",
                    "Machine Learning & Deep Learning",
                    "Operating Systems",
                    "Computer Networks",
                    "Web Technologies & REST APIs",
                ],
                certifications_note="Active member of AI/Coding Club; completed multiple ML and Python projects.",
                display_order=1,
            ),
            Education(
                user_id=admin.id,
                institution_name="[Your Senior Secondary School / Junior College]",
                degree="Higher Secondary Education (Class XII)",
                branch="Mathematics, Physics & Chemistry (MPC)",
                start_year="2020",
                end_year="2022 [Placeholder]",
                cgpa="[Your Percentage / GPA]",
                description="Completed higher secondary education with strong foundations in mathematics and computing.",
                relevant_coursework=["Mathematics", "Physics", "Chemistry", "Computer Science"],
                certifications_note="Replace with your actual school and score in Admin Dashboard.",
                display_order=2,
            ),
        ]
        db.add_all(edu_entries)
        db.commit()

    # 7. Certifications & Achievements
    if not db.query(Certification).first():
        sample_certs = [
            Certification(
                user_id=admin.id,
                title="[Sample] Python Full Stack Development Internship Certificate",
                issuer="[Company / Organization Name]",
                category="Internship",
                issue_date="2026 [Placeholder]",
                credential_id="CERT-SAMPLE-001",
                description="Sample internship certificate entry. Upload your real image or PDF certificate via Admin Dashboard.",
                display_order=1,
            ),
            Certification(
                user_id=admin.id,
                title="[Sample] Machine Learning & Deep Learning Specialization",
                issuer="[Coursera / Udemy / NPTEL]",
                category="Course Completion",
                issue_date="2025 [Placeholder]",
                credential_id="CERT-SAMPLE-002",
                description="Completed supervised learning, neural networks, and model deployment modules.",
                display_order=2,
            ),
            Certification(
                user_id=admin.id,
                title="[Sample] Smart India / Campus AI Hackathon Finalist",
                issuer="[Hackathon Organizer]",
                category="Hackathon",
                issue_date="2025 [Placeholder]",
                description="Built an AI-powered prototype in a 24-hour sprint. Edit or replace in Admin Dashboard.",
                display_order=3,
            ),
            Certification(
                user_id=admin.id,
                title="[Sample] 300+ Problems Solved in Python & SQL",
                issuer="LeetCode / HackerRank",
                category="Coding Achievement",
                issue_date="2026 [Placeholder]",
                description="Consistent problem solving across arrays, trees, dynamic programming, and SQL queries.",
                display_order=4,
            ),
        ]
        db.add_all(sample_certs)
        db.commit()

    # 8. Experience & Internships
    if not db.query(Experience).first():
        sample_exp = [
            Experience(
                user_id=admin.id,
                company_name="[Sample Company / Tech Lab]",
                role="Python & AI/ML Intern",
                employment_type="Internship",
                start_date="May 2025 [Placeholder]",
                end_date="Aug 2025 [Placeholder]",
                is_current=False,
                location="Remote / [Your City]",
                description=(
                    "Developed RESTful backend APIs with FastAPI and SQLAlchemy, built data "
                    "preprocessing pipelines in Pandas/Scikit-learn, and collaborated on React "
                    "frontend integration. [Replace with your actual internship experience]"
                ),
                skills_learned=[
                    "Python",
                    "FastAPI",
                    "SQLAlchemy",
                    "MySQL",
                    "Scikit-learn",
                    "Git & GitHub",
                ],
                certificate_url="",
                display_order=1,
            ),
        ]
        db.add_all(sample_exp)
        db.commit()
