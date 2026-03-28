const db = require('../config/db');

// @route   GET /api/courses
// @desc    Get all published courses
// @access  Public
const getAllCourses = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    let query = `
      SELECT c.*, u.name AS instructor_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) AS enrolled_count
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.is_published = TRUE
    `;
    const params = [];

    if (category) { query += ' AND c.category = ?'; params.push(category); }
    if (difficulty) { query += ' AND c.difficulty = ?'; params.push(difficulty); }
    if (search) { query += ' AND (c.title LIKE ? OR c.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    query += ' ORDER BY c.created_at DESC';
    const [courses] = await db.execute(query, params);
    res.json({ success: true, courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to fetch courses.' });
  }
};

// @route   GET /api/courses/:id
// @desc    Get single course
// @access  Public
const getCourseById = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT c.*, u.name AS instructor_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) AS enrolled_count
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.id = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Course not found.' });

    const [exams] = await db.execute('SELECT id, title, duration_minutes, total_marks FROM exams WHERE course_id = ?', [req.params.id]);
    rows[0].exams = exams;

    res.json({ success: true, course: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch course.' });
  }
};

// @route   POST /api/courses/enroll/:id
// @desc    Enroll in a course
// @access  Private
const enrollCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId = req.user.id;

    const [existing] = await db.execute('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, courseId]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Already enrolled in this course.' });
    }

    await db.execute('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)', [userId, courseId]);

    // Award XP for enrolling
    await db.execute('UPDATE users SET xp_points = xp_points + 50 WHERE id = ?', [userId]);

    // Update level based on XP
    await updateUserLevel(userId);

    // Add notification
    const [course] = await db.execute('SELECT title FROM courses WHERE id = ?', [courseId]);
    await db.execute(
      'INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)',
      [userId, `You enrolled in "${course[0].title}"! +50 XP earned 🎓`, 'enrollment']
    );

    res.status(201).json({ success: true, message: 'Successfully enrolled! +50 XP earned.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Enrollment failed.' });
  }
};

// @route   GET /api/courses/my-courses
// @desc    Get user's enrolled courses
// @access  Private
const getMyCourses = async (req, res) => {
  try {
    const [courses] = await db.execute(`
      SELECT c.*, e.progress, e.completed, e.enrolled_at
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.user_id = ?
      ORDER BY e.enrolled_at DESC
    `, [req.user.id]);

    res.json({ success: true, courses });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch your courses.' });
  }
};

// @route   PUT /api/courses/progress/:enrollmentId
// @desc    Update course progress
// @access  Private
const updateProgress = async (req, res) => {
  const { progress } = req.body;
  try {
    const completed = progress >= 100;
    const completedAt = completed ? new Date() : null;
    await db.execute(
      'UPDATE enrollments SET progress = ?, completed = ?, completed_at = ? WHERE id = ? AND user_id = ?',
      [Math.min(progress, 100), completed, completedAt, req.params.enrollmentId, req.user.id]
    );

    if (completed) {
      await db.execute('UPDATE users SET xp_points = xp_points + 200 WHERE id = ?', [req.user.id]);
      await updateUserLevel(req.user.id);
    }

    res.json({ success: true, message: 'Progress updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not update progress.' });
  }
};

const updateUserLevel = async (userId) => {
  const [rows] = await db.execute('SELECT xp_points FROM users WHERE id = ?', [userId]);
  const xp = rows[0].xp_points;
  const level = Math.floor(xp / 500) + 1;
  await db.execute('UPDATE users SET level = ? WHERE id = ?', [level, userId]);
};

module.exports = { getAllCourses, getCourseById, enrollCourse, getMyCourses, updateProgress };