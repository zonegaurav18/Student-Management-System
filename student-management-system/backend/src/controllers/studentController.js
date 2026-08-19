const { pool } = require('../config/db');

// GET /api/students?search=&status=&page=&limit=&sortBy=&sortDir=
async function listStudents(req, res, next) {
  try {
    const {
      search = '',
      status,
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortDir = 'DESC',
    } = req.query;

    const allowedSort = ['first_name', 'last_name', 'email', 'enrollment_date', 'created_at', 'status'];
    const sortColumn = allowedSort.includes(sortBy) ? sortBy : 'created_at';
    const direction = sortDir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push(
        '(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR student_code LIKE ?)'
      );
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);
    const offset = (pageNum - 1) * limitNum;

    const [rows] = await pool.query(
      `SELECT * FROM students ${whereClause} ORDER BY ${sortColumn} ${direction} LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM students ${whereClause}`,
      params
    );

    res.json({
      data: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getStudent(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Student not found.' });

    const [enrollments] = await pool.query(
      `SELECT e.id, e.status, e.grade, e.enrolled_on, c.id AS course_id, c.title, c.course_code
       FROM enrollments e JOIN courses c ON c.id = e.course_id
       WHERE e.student_id = ?`,
      [req.params.id]
    );

    res.json({ ...rows[0], enrollments });
  } catch (err) {
    next(err);
  }
}

async function createStudent(req, res, next) {
  try {
    const {
      student_code, first_name, last_name, email, phone,
      date_of_birth, gender, address, enrollment_date, status,
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO students
       (student_code, first_name, last_name, email, phone, date_of_birth, gender, address, enrollment_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student_code, first_name, last_name, email, phone || null,
        date_of_birth || null, gender || null, address || null,
        enrollment_date || new Date().toISOString().slice(0, 10),
        status || 'active',
      ]
    );

    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateStudent(req, res, next) {
  try {
    const fields = [
      'student_code', 'first_name', 'last_name', 'email', 'phone',
      'date_of_birth', 'gender', 'address', 'enrollment_date', 'status',
    ];
    const updates = [];
    const params = [];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(req.body[field]);
      }
    });

    if (!updates.length) {
      return res.status(400).json({ message: 'No fields provided to update.' });
    }

    params.push(req.params.id);
    const [result] = await pool.query(
      `UPDATE students SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
