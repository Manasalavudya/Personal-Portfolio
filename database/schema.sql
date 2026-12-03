-- Personal Portfolio Website - MySQL 8.0+ Schema
-- Database: personal_portfolio

CREATE DATABASE IF NOT EXISTS personal_portfolio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE personal_portfolio;

-- 1. Users (Admin authentication)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'admin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Personal Information
CREATE TABLE IF NOT EXISTS personal_information (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    full_name VARCHAR(120) NOT NULL,
    headline VARCHAR(255) NOT NULL,
    typing_roles JSON NOT NULL,
    short_intro TEXT NOT NULL,
    about_intro TEXT NOT NULL,
    career_objectives TEXT NULL,
    technical_interests TEXT NULL,
    professional_goals TEXT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(40) NULL,
    location VARCHAR(120) NULL,
    profile_image_url VARCHAR(500) NULL,
    resume_url VARCHAR(500) NULL,
    resume_filename VARCHAR(255) NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_personal_info_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 3. Technical Skills (proficiency is NULL until configured by portfolio owner)
CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(80) NOT NULL,
    proficiency INT NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_skill_proficiency CHECK (proficiency IS NULL OR (proficiency >= 0 AND proficiency <= 100)),
    CONSTRAINT uq_skill_name_category UNIQUE (name, category),
    CONSTRAINT fk_skills_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_skills_category (category)
) ENGINE=InnoDB;

-- 4. Projects
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(220) NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    detailed_description TEXT NULL,
    category VARCHAR(80) NOT NULL,
    technologies JSON NOT NULL,
    highlights JSON NULL,
    image_url VARCHAR(500) NULL,
    github_url VARCHAR(500) NULL,
    live_demo_url VARCHAR(500) NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_projects_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_projects_category (category)
) ENGINE=InnoDB;

-- 5. Education
CREATE TABLE IF NOT EXISTS education (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    institution_name VARCHAR(200) NOT NULL,
    degree VARCHAR(150) NOT NULL,
    branch VARCHAR(150) NULL,
    start_year VARCHAR(20) NOT NULL,
    end_year VARCHAR(20) NOT NULL,
    cgpa VARCHAR(30) NULL,
    description TEXT NULL,
    relevant_coursework JSON NULL,
    certifications_note TEXT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_education_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. Certifications & Achievements
CREATE TABLE IF NOT EXISTS certifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    title VARCHAR(200) NOT NULL,
    issuer VARCHAR(150) NOT NULL,
    category VARCHAR(80) NOT NULL,
    issue_date VARCHAR(40) NULL,
    credential_id VARCHAR(120) NULL,
    credential_url VARCHAR(500) NULL,
    file_url VARCHAR(500) NULL,
    file_type VARCHAR(20) NULL,
    description TEXT NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_certifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_certifications_category (category)
) ENGINE=InnoDB;

-- 7. Experience & Internships
CREATE TABLE IF NOT EXISTS experiences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    company_name VARCHAR(180) NOT NULL,
    role VARCHAR(150) NOT NULL,
    employment_type VARCHAR(60) NOT NULL DEFAULT 'Internship',
    start_date VARCHAR(40) NOT NULL,
    end_date VARCHAR(40) NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    location VARCHAR(120) NULL,
    description TEXT NOT NULL,
    skills_learned JSON NULL,
    certificate_url VARCHAR(500) NULL,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_experiences_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_contact_created_at (created_at)
) ENGINE=InnoDB;

-- 9. Social Links
CREATE TABLE IF NOT EXISTS social_links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    platform VARCHAR(60) NOT NULL,
    label VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL,
    icon VARCHAR(60) NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_social_links_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 10. Visitor Analytics
CREATE TABLE IF NOT EXISTS visitor_analytics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    page_path VARCHAR(255) NOT NULL,
    visitor_hash VARCHAR(64) NOT NULL,
    referrer VARCHAR(500) NULL,
    user_agent VARCHAR(500) NULL,
    visited_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_visitor_visited_at (visited_at),
    INDEX idx_visitor_hash (visitor_hash)
) ENGINE=InnoDB;
