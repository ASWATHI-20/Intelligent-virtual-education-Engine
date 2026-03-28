const db = require('../config/db');

// @route   GET /api/community/posts
// @desc    Get all posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    const { category, sort = 'latest' } = req.query;
    let query = `
      SELECT p.*, u.name AS author_name, u.avatar AS author_avatar, u.level AS author_level,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
    `;
    const params = [];
    if (category && category !== 'all') {
      query += ' WHERE p.category = ?';
      params.push(category);
    }
    if (sort === 'popular') query += ' ORDER BY p.upvotes DESC, p.created_at DESC';
    else if (sort === 'views') query += ' ORDER BY p.views DESC';
    else query += ' ORDER BY p.created_at DESC';

    const [posts] = await db.execute(query, params);
    res.json({ success: true, posts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch posts.' });
  }
};

// @route   GET /api/community/posts/:id
// @desc    Get single post with comments
// @access  Public
const getPostById = async (req, res) => {
  try {
    const [posts] = await db.execute(`
      SELECT p.*, u.name AS author_name, u.avatar AS author_avatar, u.level AS author_level
      FROM posts p JOIN users u ON p.user_id = u.id WHERE p.id = ?
    `, [req.params.id]);

    if (posts.length === 0) return res.status(404).json({ success: false, message: 'Post not found.' });

    // Increment views
    await db.execute('UPDATE posts SET views = views + 1 WHERE id = ?', [req.params.id]);

    const [comments] = await db.execute(`
      SELECT c.*, u.name AS author_name, u.avatar AS author_avatar
      FROM comments c JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ? ORDER BY c.created_at ASC
    `, [req.params.id]);

    res.json({ success: true, post: { ...posts[0], comments } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch post.' });
  }
};

// @route   POST /api/community/posts
// @desc    Create a post
// @access  Private
const createPost = async (req, res) => {
  const { title, content, category } = req.body;
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required.' });
  }
  try {
    const [result] = await db.execute(
      'INSERT INTO posts (user_id, title, content, category) VALUES (?, ?, ?, ?)',
      [req.user.id, title, content, category || 'general']
    );

    // Award XP for posting
    await db.execute('UPDATE users SET xp_points = xp_points + 25 WHERE id = ?', [req.user.id]);

    res.status(201).json({ success: true, message: 'Post created! +25 XP', postId: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create post.' });
  }
};

// @route   POST /api/community/posts/:id/comment
// @desc    Add a comment
// @access  Private
const addComment = async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ success: false, message: 'Comment cannot be empty.' });

  try {
    const [result] = await db.execute(
      'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
      [req.params.id, req.user.id, content]
    );

    await db.execute('UPDATE users SET xp_points = xp_points + 10 WHERE id = ?', [req.user.id]);

    res.status(201).json({ success: true, message: 'Comment added! +10 XP', commentId: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add comment.' });
  }
};

// @route   POST /api/community/posts/:id/vote
// @desc    Upvote a post
// @access  Private
const votePost = async (req, res) => {
  const { voteType } = req.body; // 'up' or 'down'
  try {
    const [existing] = await db.execute(
      'SELECT * FROM post_votes WHERE post_id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length > 0) {
      if (existing[0].vote_type === voteType) {
        // Remove vote (toggle)
        await db.execute('DELETE FROM post_votes WHERE post_id = ? AND user_id = ?', [req.params.id, req.user.id]);
        const delta = voteType === 'up' ? -1 : 1;
        await db.execute('UPDATE posts SET upvotes = upvotes + ? WHERE id = ?', [delta, req.params.id]);
        return res.json({ success: true, message: 'Vote removed.' });
      } else {
        // Change vote
        await db.execute('UPDATE post_votes SET vote_type = ? WHERE post_id = ? AND user_id = ?', [voteType, req.params.id, req.user.id]);
        const delta = voteType === 'up' ? 2 : -2;
        await db.execute('UPDATE posts SET upvotes = upvotes + ? WHERE id = ?', [delta, req.params.id]);
        return res.json({ success: true, message: 'Vote changed.' });
      }
    }

    await db.execute('INSERT INTO post_votes (post_id, user_id, vote_type) VALUES (?, ?, ?)', [req.params.id, req.user.id, voteType]);
    const delta = voteType === 'up' ? 1 : -1;
    await db.execute('UPDATE posts SET upvotes = upvotes + ? WHERE id = ?', [delta, req.params.id]);

    res.json({ success: true, message: 'Vote recorded.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to vote.' });
  }
};

// @route   DELETE /api/community/posts/:id
// @desc    Delete a post
// @access  Private
const deletePost = async (req, res) => {
  try {
    const [posts] = await db.execute('SELECT user_id FROM posts WHERE id = ?', [req.params.id]);
    if (posts.length === 0) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (posts[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
    }
    await db.execute('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Post deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete post.' });
  }
};

module.exports = { getPosts, getPostById, createPost, addComment, votePost, deletePost };