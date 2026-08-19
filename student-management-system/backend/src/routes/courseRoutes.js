const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  listCourses, getCourse, createCourse, updateCourse, deleteCourse, enrollStudent,
} = require('../controllers/courseController');

router.use(authenticate);

const courseValidation = [
  body('course_code').trim().notEmpty().withMessage('course_code is required.'),
  body('title').trim().notEmpty().withMessage('title is required.'),
];

router.get('/', listCourses);
router.get('/:id', getCourse);
router.post('/', authorize('admin', 'staff'), courseValidation, validate, createCourse);
router.put('/:id', authorize('admin', 'staff'), updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);
router.post(
  '/:id/enroll',
  authorize('admin', 'staff'),
  [body('student_id').isInt().withMessage('student_id must be an integer.')],
  validate,
  enrollStudent
);

module.exports = router;
