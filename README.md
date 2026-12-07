<<<<<<< HEAD
# Personal Portfolio Website — Full Stack Python & React Application

A complete, production-ready, responsive Personal Portfolio Website built for an aspiring **AI/ML Engineer, Python Developer, and Full Stack Web Developer**.

- **Frontend:** React.js, Vite, Tailwind CSS, Axios, React Router, Lucide Icons
- **Backend:** Python, FastAPI, SQLAlchemy 2.0, Pydantic v2, JWT Authentication (`PyJWT`), `bcrypt`
- **Database:** MySQL (`personal_portfolio`)
- **Deployment Ready:** Vercel (Frontend), Render (Backend + Persistent Disk / optional Cloudinary), Hosted MySQL (Aiven / Railway / PlanetScale / RDS)

---

## Project Folder Structure

```text
personal-portfolio/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── common/
│   │   │   └── projects/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── auth.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── seed.py
│   ├── tests/
│   │   └── test_api.py
│   ├── uploads/
│   │   ├── certificates/
│   │   ├── profile/
│   │   ├── projects/
│   │   └── resume/
│   ├── .env.example
│   └── requirements.txt
├── database/
│   └── schema.sql
├── render.yaml
├── .gitignore
└── README.md
```

---

## Key Features

- **Modern Responsive UI:** Dark & light theme toggle, gradient accents, smooth animations, and mobile/tablet/desktop support.
- **Hero Section:** Profile photo, animated typing effect (`Python Developer`, `AI/ML Engineer`, `Full Stack Developer`, `Problem Solver`), Download Resume button, View Projects, Contact Me, GitHub & LinkedIn links.
- **About & Education Timeline:** Career objectives, technical interests, professional goals, college, degree, CGPA, and coursework.
- **Technical Skills (No Invented Proficiencies):** Grouped across Programming Languages, Frontend, Backend, Database, AI/ML, and Developer Tools. Skill proficiency bars remain unconfigured (`Not configured`) until you set your real proficiency values in the Admin Dashboard.
- **Interactive Projects:** Category filter, technology filter, keyword search, and detailed project modal. Pre-seeded with editable sample projects (*VESTORA*, *Student Pass/Fail Prediction System*, *AI-Powered Soldier Risk Detection System*, *Customer Churn Prediction*).
- **Certifications & Experience:** Timeline layout for internships plus image/PDF certificate uploads.
- **Resume Page & PDF Download:** Recruiter-ready resume summary + real PDF download (`GET /api/resume`).
- **Contact Form:** Client & server validation, anti-spam honeypot & rate limiting, saved to MySQL `contact_messages`, plus optional SMTP email notifications.
- **Secure Admin Dashboard (`/admin/login` -> `/admin`):** JWT authentication, visitor analytics, unread message inbox, and full CRUD for profile, photo, resume PDF, projects, skills, education, experiences, certifications, and social links.

---

## 1. MySQL Database Setup

1. Ensure MySQL 8.0+ is running locally.
2. Run the schema script to create the `personal_portfolio` database and all 10 tables:

```bash
mysql -u root -p < database/schema.sql
```

Or open MySQL Workbench / CLI and execute [`database/schema.sql`](database/schema.sql).

---

## 2. Backend Setup (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example`:

```bash
cp .env.example .env
```

Edit `backend/.env` and update:
- `SECRET_KEY` (use a strong random 32+ character string)
- `DATABASE_URL=mysql+mysqlconnector://root:YOUR_MYSQL_PASSWORD@localhost:3306/personal_portfolio`
- `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (used to seed your initial admin account on first startup)
- Optional `SMTP_*` variables for email notifications on contact form submissions

Start the FastAPI backend server:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- **Backend API URL:** `http://localhost:8000`
- **Swagger Documentation URL:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/api/health`

Run backend automated tests:

```bash
python -m pytest -v tests/test_api.py
```

---

## 3. Frontend Setup (React.js + Vite + Tailwind CSS)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

- **Localhost Frontend URL:** `http://localhost:5173`
- **Admin Login URL:** `http://localhost:5173/admin/login`

---

## 4. Placeholder Data Checklist (Update via Admin Dashboard)

After logging into `/admin`, replace these seeded placeholder items with your real details:
1. **Profile & Photo:** `[YOUR NAME]`, email, phone, location, bio, and profile picture.
2. **Resume PDF:** Upload your real PDF resume to replace `Sample_Portfolio_Resume.pdf`.
3. **Social Links:** Update GitHub, LinkedIn, and LeetCode URLs.
4. **Skills:** Set your actual proficiency percentage (`0–100`) for each skill.
5. **Projects:** Replace sample GitHub / Live Demo links, descriptions, and cover images for VESTORA, Student Pass/Fail Prediction, Soldier Risk Detection, and Customer Churn Prediction.
6. **Education, Experience & Certifications:** Update your college, CGPA, graduation year, internships, and upload real certificate images/PDFs.

---

## 5. GitHub Upload Instructions

```bash
cd personal-portfolio
git init
git add .
git commit -m "Initial commit: Full Stack Personal Portfolio (FastAPI + React + MySQL)"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/personal-portfolio.git
git push -u origin main
```

> Ensure `.env` files are never committed (already ignored in `.gitignore`).

---

## 6. Public Deployment Instructions (No Localhost Dependencies)

### A. Hosted MySQL Database
1. Provision a managed MySQL 8 database (e.g., **Aiven**, **Railway**, **AWS RDS**, or **Clever Cloud**).
2. Run `database/schema.sql` against the hosted database (or let FastAPI `create_all` initialize tables on first boot).
3. Copy the connection string in SQLAlchemy format:
   `mysql+mysqlconnector://USER:PASSWORD@HOST:PORT/personal_portfolio`

### B. Backend Deployment on Render
1. Push your repository to GitHub.
2. In Render, choose **New + -> Blueprint** (uses `render.yaml`) or **Web Service**:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Disk Mount:** `/var/data/uploads` (so profile photos, certificates, and resumes persist across deploys)
3. Set Render Environment Variables:
   - `ENVIRONMENT=production`
   - `DEBUG=false`
   - `SECRET_KEY=<strong-random-secret>`
   - `DATABASE_URL=<hosted-mysql-url>`
   - `UPLOAD_DIR=/var/data/uploads`
   - `CORS_ORIGINS=https://your-portfolio.vercel.app`
   - `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` and `SMTP_*`
4. Deploy and verify `https://your-backend.onrender.com/api/health` and `/docs`.

### C. Frontend Deployment on Vercel
1. In Vercel, import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add Environment Variable in Vercel:
   - `VITE_API_URL=https://your-backend.onrender.com`
5. Deploy! `frontend/vercel.json` automatically handles React Router SPA fallback routes.
6. Update `CORS_ORIGINS` on Render to match your final Vercel URL (`https://your-portfolio.vercel.app`).
=======
# Personal-Portfolio
A personal portfolio showcasing my skills in Python, AI/ML, and Web Development, along with my projects, education, certifications, and achievements. Designed with a modern, responsive interface to highlight my technical abilities and professional growth.
>>>>>>> 35fca4cc1312931d2f9112b9c1c521d049194fbd
