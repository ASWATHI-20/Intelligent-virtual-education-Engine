const express = require('express');
const router = express.Router();
const { generateRoadmap, getMyRoadmaps, getRoadmapById } = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateRoadmap);
router.get('/my-roadmaps', protect, getMyRoadmaps);
router.get('/:id', protect, getRoadmapById);

module.exports = router;