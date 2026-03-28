const express = require('express');
const router = express.Router();
const { getPosts, getPostById, createPost, addComment, votePost, deletePost } = require('../controllers/communityController');
const { protect } = require('../middleware/authMiddleware');

router.get('/posts', getPosts);
router.get('/posts/:id', getPostById);
router.post('/posts', protect, createPost);
router.post('/posts/:id/comment', protect, addComment);
router.post('/posts/:id/vote', protect, votePost);
router.delete('/posts/:id', protect, deletePost);

module.exports = router;