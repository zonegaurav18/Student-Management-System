const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  listAttendance, recordBulkAttendance, updateAttendance, deleteAttendance,
} = require('../controllers/attendanceController');

router.use(authenticate);

router.get('/', listAttendance);
router.post(
  '/bulk',
  authorize('admin', 'staff'),
  [
    body('course_id').isInt().withMessage('course_id must be an integer.'),
    body('session_date').isISO8601().withMessage('session_date must be a valid date.'),
    body('records').isArray({ min: 1 }).withMessage('records must be a non-empty array.'),
  ],
  validate,
  recordBulkAttendance
);
router.put('/:id', authorize('admin', 'staff'), updateAttendance);
router.delete('/:id', authorize('admin'), deleteAttendance);

module.exports = router;
