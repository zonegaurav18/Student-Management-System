const { pool } = require('../config/db');

async function listCourses(req, res, next) {
  try {
    const { search = '', status, page = 1, limit = 10 } = req.query;
    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(title LIKE ? OR course_code LIKE ? OR instructor LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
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
      `SELECT c.*,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id AND e.status = 'enrolled') AS enrolled_count
       FROM courses c ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM courses ${whereClause}`, params);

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

async function getCourse(req, res, next) {
  try {
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Course not found.' });

    const [students] = await pool.query(
      `SELECT s.id, s.student_code, s.first_name, s.last_name, e.status, e.grade
       FROM enrollments e JOIN students s ON s.id = e.student_id
       WHERE e.course_id = ?`,
      [req.params.id]
    );

    res.json({ ...rows[0], students });
  } catch (err) {
    next(err);
  }
}

async function createCourse(req, res, next) {
  try {
    const { course_code, title, description, credits, instructor, capacity, semester, status } = req.body;
    const [result] = await pool.query(
      `INSERT INTO courses (course_code, title, description, credits, instructor, capacity, semester, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [course_code, title, description || null, credits || 3, instructor || null, capacity || 30, semester || null, status || 'active']
    );
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateCourse(req, res, next) {
  try {
    const fields = ['course_code', 'title', 'description', 'credits', 'instructor', 'capacity', 'semester', 'status'];
    const updates = [];
    const params = [];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(req.body[field]);
      }
    });

    if (!updates.length) return res.status(400).json({ message: 'No fields provided to update.' });

    params.push(req.params.id);
    const [result] = await pool.query(`UPDATE courses SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Course not found.' });

    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deleteCourse(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM courses WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Course not found.' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

async function enrollStudent(req, res, next) {
  try {
    const { student_id } = req.body;
    const courseId = req.params.id;

    await pool.query(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
      [student_id, courseId]
    );
    res.status(201).json({ message: 'Student enrolled successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCourses, getCourse, createCourse, updateCourse, deleteCourse, enrollStudent,
};
