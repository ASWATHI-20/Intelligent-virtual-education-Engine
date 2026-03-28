const db = require('../config/db');

// @route   GET /api/dashboard
// @desc    Get dashboard data for logged-in user
// @access  Private
const getDashboard = async (req, res) => {
  const userId = req.user.id;
  try {
    // User full info
    const [userRows] = await db.execute(
      'SELECT id, name, email, xp_points, level, streak, avatar, bio, created_at FROM users WHERE id = ?',
      [userId]
    );
    const user = userRows[0];

    // Enrolled courses with progress
    const [enrollments] = await db.execute(`
      SELECT c.id, c.title, c.category, c.difficulty, c.duration_hours, c.total_lessons,
        e.progress, e.completed, e.enrolled_at
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = ?
      ORDER BY e.enrolled_at DESC LIMIT 4
    `, [userId]);

    // Recent exam attempts
    const [recentExams] = await db.execute(`
      SELECT ea.score, ea.total_marks, ea.passed, ea.submitted_at, e.title AS exam_title
      FROM exam_attempts ea
      JOIN exams e ON ea.exam_id = e.id
      WHERE ea.user_id = ?
      ORDER BY ea.submitted_at DESC LIMIT 5
    `, [userId]);

    // Unread notifications
    const [notifications] = await db.execute(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
      [userId]
    );

    // Stats
    const [[{ totalEnrolled }]] = await db.execute('SELECT COUNT(*) AS totalEnrolled FROM enrollments WHERE user_id = ?', [userId]);
    const [[{ totalCompleted }]] = await db.execute('SELECT COUNT(*) AS totalCompleted FROM enrollments WHERE user_id = ? AND completed = TRUE', [userId]);
    const [[{ totalExams }]] = await db.execute('SELECT COUNT(*) AS totalExams FROM exam_attempts WHERE user_id = ?', [userId]);
    const [[{ passedExams }]] = await db.execute('SELECT COUNT(*) AS passedExams FROM exam_attempts WHERE user_id = ? AND passed = TRUE', [userId]);
    const [[{ totalPosts }]] = await db.execute('SELECT COUNT(*) AS totalPosts FROM posts WHERE user_id = ?', [userId]);

    // Rank
    const [[{ belowCount }]] = await db.execute(
      'SELECT COUNT(*) AS belowCount FROM users WHERE role = "student" AND xp_points > ?',
      [user.xp_points]
    );
    const rank = belowCount + 1;

    // XP to next level
    const nextLevelXp = user.level * 500;
    const currentLevelXp = (user.level - 1) * 500;
    const xpProgress = Math.round(((user.xp_points - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100);

    // Mark notifications as read
    await db.execute('UPDATE notifications SET is_read = TRUE WHERE user_id = ?', [userId]);

    res.json({
      success: true,
      dashboard: {
        user: { ...user, rank, xpProgress, nextLevelXp },
        stats: {
          totalEnrolled,
          totalCompleted,
          totalExams,
          passedExams,
          totalPosts,
          xpPoints: user.xp_points,
          level: user.level,
          streak: user.streak,
          rank
        },
        enrollments,
        recentExams,
        notifications
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to load dashboard.' });
  }
};

module.exports = { getDashboard };