const express = require('express');
const router = express.Router();
const { getExam, submitExam, getMyAttempts } = require('../controllers/examController');
const { protect } = require('../middleware/authMiddleware');

router.get('/attempts/my', protect, getMyAttempts);
router.get('/:examId', protect, getExam);
router.post('/:examId/submit', protect, submitExam);

module.exports = router;