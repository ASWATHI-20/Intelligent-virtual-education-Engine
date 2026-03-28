const db = require('../config/db');

// @route   GET /api/leaderboard
// @desc    Get global leaderboard
// @access  Public
const getLeaderboard = async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT
        u.id,
        u.name,
        u.xp_points,
        u.level,
        u.streak,
        u.avatar,
        (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id) AS courses_enrolled,
        (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id AND completed = TRUE) AS courses_completed,
        (SELECT COUNT(*) FROM exam_attempts WHERE user_id = u.id AND passed = TRUE) AS exams_passed,
        (SELECT COUNT(*) FROM posts WHERE user_id = u.id) AS posts_count
      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.xp_points DESC
      LIMIT 50
    `);

    const leaderboard = users.map((user, index) => ({
      ...user,
      rank: index + 1,
      badge: getBadge(index + 1, user.xp_points)
    }));

    res.json({ success: true, leaderboard });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch leaderboard.' });
  }
};

// @route   GET /api/leaderboard/my-rank
// @desc    Get current user's rank
// @access  Private
const getMyRank = async (req, res) => {
  try {
    const [[{ total }]] = await db.execute(
      'SELECT COUNT(*) AS total FROM users WHERE role = "student" AND xp_points > (SELECT xp_points FROM users WHERE id = ?)',
      [req.user.id]
    );

    const [userRows] = await db.execute(
      'SELECT id, name, xp_points, level, streak FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({
      success: true,
      rank: total + 1,
      user: userRows[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get rank.' });
  }
};

const getBadge = (rank, xp) => {
  if (rank === 1) return { label: '👑 Champion', color: '#FFD700' };
  if (rank === 2) return { label: '🥈 Runner-up', color: '#C0C0C0' };
  if (rank === 3) return { label: '🥉 Third Place', color: '#CD7F32' };
  if (xp >= 2000) return { label: '💎 Diamond', color: '#B9F2FF' };
  if (xp >= 1000) return { label: '🏆 Platinum', color: '#E5E4E2' };
  if (xp >= 500) return { label: '⭐ Gold', color: '#FFD700' };
  if (xp >= 200) return { label: '🔵 Silver', color: '#C0C0C0' };
  return { label: '🟢 Rising Star', color: '#50C878' };
};

module.exports = { getLeaderboard, getMyRank };