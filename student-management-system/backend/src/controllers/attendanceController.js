const { pool } = require('../config/db');

// GET /api/attendance?course_id=&student_id=&date=&page=&limit=
async function listAttendance(req, res, next) {
  try {
    const { course_id, student_id, date, page = 1, limit = 20 } = req.query;
    const conditions = [];
    const params = [];

    if (course_id) { conditions.push('a.course_id = ?'); params.push(course_id); }
    if (student_id) { conditions.push('a.student_id = ?'); params.push(student_id); }
    if (date) { conditions.push('a.session_date = ?'); params.push(date); }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 200);
    const offset = (pageNum - 1) * limitNum;

    const [rows] = await pool.query(
      `SELECT a.*, s.first_name, s.last_name, s.student_code, c.title AS course_title, c.course_code
       FROM attendance a
       JOIN students s ON s.id = a.student_id
       JOIN courses c ON c.id = a.course_id
       ${whereClause}
       ORDER BY a.session_date DESC LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM attendance a ${whereClause}`,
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

// POST /api/attendance/bulk  { course_id, session_date, records: [{student_id, status}] }
async function recordBulkAttendance(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { course_id, session_date, records } = req.body;
    if (!Array.isArray(records) || !records.length) {
      return res.status(400).json({ message: 'records must be a non-empty array.' });
    }

    await conn.beginTransaction();
    for (const record of records) {
      await conn.query(
        `INSERT INTO attendance (student_id, course_id, session_date, status, recorded_by)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE status = VALUES(status), recorded_by = VALUES(recorded_by)`,
        [record.student_id, course_id, session_date, record.status || 'present', req.user.id]
      );
    }
    await conn.commit();

    res.status(201).json({ message: `Attendance recorded for ${records.length} student(s).` });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function updateAttendance(req, res, next) {
  try {
    const { status } = req.body;
    const [result] = await pool.query(
      'UPDATE attendance SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Attendance record not found.' });
    res.json({ message: 'Attendance updated.' });
  } catch (err) {
    next(err);
  }
}

async function deleteAttendance(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM attendance WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Attendance record not found.' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { listAttendance, recordBulkAttendance, updateAttendance, deleteAttendance };
