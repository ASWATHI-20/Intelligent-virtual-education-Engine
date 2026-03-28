const express = require('express');
const router = express.Router();
const { getAllCourses, getCourseById, enrollCourse, getMyCourses, updateProgress } = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllCourses);
router.get('/my-courses', protect, getMyCourses);
router.get('/:id', getCourseById);
router.post('/enroll/:id', protect, enrollCourse);
router.put('/progress/:enrollmentId', protect, updateProgress);

module.exports = router;