-- =====================================================================
-- Student Management System - Database Schema
-- Engine: MySQL 8.0+
-- =====================================================================

CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE student_management;

-- ---------------------------------------------------------------------
-- users: administrators / staff who log into the system
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(160)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- students
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  student_code    VARCHAR(30)  NOT NULL UNIQUE,
  first_name      VARCHAR(80)  NOT NULL,
  last_name       VARCHAR(80)  NOT NULL,
  email           VARCHAR(160) NOT NULL UNIQUE,
  phone           VARCHAR(30),
  date_of_birth   DATE,
  gender          ENUM('male', 'female', 'other'),
  address         VARCHAR(255),
  enrollment_date DATE NOT NULL DEFAULT (CURRENT_DATE),
  status          ENUM('active', 'inactive', 'graduated', 'suspended') NOT NULL DEFAULT 'active',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_students_name (last_name, first_name),
  INDEX idx_students_status (status)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- courses
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  course_code   VARCHAR(20)  NOT NULL UNIQUE,
  title         VARCHAR(160) NOT NULL,
  description   TEXT,
  credits       INT NOT NULL DEFAULT 3,
  instructor    VARCHAR(120),
  capacity      INT NOT NULL DEFAULT 30,
  semester      VARCHAR(30),
  status        ENUM('active', 'archived') NOT NULL DEFAULT 'active',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_courses_title (title)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- enrollments: many-to-many between students and courses
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  student_id   INT NOT NULL,
  course_id    INT NOT NULL,
  enrolled_on  DATE NOT NULL DEFAULT (CURRENT_DATE),
  grade        VARCHAR(5),
  status       ENUM('enrolled', 'completed', 'dropped') NOT NULL DEFAULT 'enrolled',
  CONSTRAINT fk_enrollments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_enrollments_course  FOREIGN KEY (course_id)  REFERENCES courses(id)  ON DELETE CASCADE,
  UNIQUE KEY uq_student_course (student_id, course_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- attendance: one row per student/course/date
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  student_id    INT NOT NULL,
  course_id     INT NOT NULL,
  session_date  DATE NOT NULL,
  status        ENUM('present', 'absent', 'late', 'excused') NOT NULL DEFAULT 'present',
  recorded_by   INT,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_attendance_course  FOREIGN KEY (course_id)  REFERENCES courses(id)  ON DELETE CASCADE,
  CONSTRAINT fk_attendance_user    FOREIGN KEY (recorded_by) REFERENCES users(id)   ON DELETE SET NULL,
  UNIQUE KEY uq_attendance_entry (student_id, course_id, session_date),
  INDEX idx_attendance_date (session_date)
) ENGINE=InnoDB;
