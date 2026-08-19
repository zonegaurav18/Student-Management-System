const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  listStudents, getStudent, createStudent, updateStudent, deleteStudent,
} = require('../controllers/studentController');

router.use(authenticate);

const studentValidation = [
  body('student_code').trim().notEmpty().withMessage('student_code is required.'),
  body('first_name').trim().notEmpty().withMessage('first_name is required.'),
  body('last_name').trim().notEmpty().withMessage('last_name is required.'),
  body('email').isEmail().withMessage('A valid email is required.'),
];

router.get('/', listStudents);
router.get('/:id', getStudent);
router.post('/', authorize('admin', 'staff'), studentValidation, validate, createStudent);
router.put('/:id', authorize('admin', 'staff'), updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);

module.exports = router;
