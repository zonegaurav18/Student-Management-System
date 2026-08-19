const { pool } = require('../config/db');

async function getStats(req, res, next) {
  try {
    const [[studentTotals]] = await pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'active') AS active,
              SUM(status = 'graduated') AS graduated,
              SUM(status = 'inactive') AS inactive,
              SUM(status = 'suspended') AS suspended
       FROM students`
    );

    const [[courseTotals]] = await pool.query(
      `SELECT COUNT(*) AS total, SUM(status = 'active') AS active FROM courses`
    );

    const [[enrollmentTotals]] = await pool.query(
      `SELECT COUNT(*) AS total FROM enrollments WHERE status = 'enrolled'`
    );

    const [attendanceToday] = await pool.query(
      `SELECT status, COUNT(*) AS count FROM attendance WHERE session_date = CURRENT_DATE GROUP BY status`
    );

    const [recentStudents] = await pool.query(
      `SELECT id, first_name, last_name, student_code, enrollment_date
       FROM students ORDER BY created_at DESC LIMIT 5`
    );

    const [enrollmentTrend] = await pool.query(
      `SELECT DATE_FORMAT(enrolled_on, '%Y-%m') AS month, COUNT(*) AS count
       FROM enrollments
       GROUP BY month
       ORDER BY month DESC
       LIMIT 6`
    );

    res.json({
      students: studentTotals,
      courses: courseTotals,
      activeEnrollments: enrollmentTotals.total,
      attendanceToday,
      recentStudents,
      enrollmentTrend: enrollmentTrend.reverse(),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
