/**
 * Seeds the database with an initial admin user and a few sample records.
 * Run with: npm run seed
 */
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function seed() {
  const conn = await pool.getConnection();
  try {
    const passwordHash = await bcrypt.hash('Admin@123', 10);

    await conn.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES (?, ?, ?, 'admin')
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      ['System Administrator', 'admin@example.com', passwordHash]
    );

    await conn.query(
      `INSERT INTO courses (course_code, title, description, credits, instructor, capacity, semester)
       VALUES
       ('CS101', 'Introduction to Computer Science', 'Fundamentals of programming and computational thinking.', 3, 'Dr. A. Rao', 40, 'Fall 2026'),
       ('MATH201', 'Discrete Mathematics', 'Logic, sets, combinatorics and graph theory.', 4, 'Dr. S. Iyer', 35, 'Fall 2026')
       ON DUPLICATE KEY UPDATE title = VALUES(title)`
    );

    await conn.query(
      `INSERT INTO students (student_code, first_name, last_name, email, phone, gender, status)
       VALUES
       ('STU0001', 'Riya', 'Sharma', 'riya.sharma@example.com', '9990001111', 'female', 'active'),
       ('STU0002', 'Arjun', 'Verma', 'arjun.verma@example.com', '9990002222', 'male', 'active')
       ON DUPLICATE KEY UPDATE first_name = VALUES(first_name)`
    );

    console.log('Seed complete. Admin login -> email: admin@example.com | password: Admin@123');
  } catch (err) {
    console.error('Seeding failed:', err.message);
  } finally {
    conn.release();
    process.exit(0);
  }
}

seed();
