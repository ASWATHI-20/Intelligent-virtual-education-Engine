const db = require('../config/db');

// @route   GET /api/exams/:examId
// @desc    Get exam with questions (shuffled)
// @access  Private
const getExam = async (req, res) => {
  try {
    const [exams] = await db.execute('SELECT * FROM exams WHERE id = ?', [req.params.examId]);
    if (exams.length === 0) return res.status(404).json({ success: false, message: 'Exam not found.' });

    const [questions] = await db.execute(
      'SELECT id, question_text, option_a, option_b, option_c, option_d, marks FROM questions WHERE exam_id = ?',
      [req.params.examId]
    );

    // Shuffle questions
    const shuffled = questions.sort(() => Math.random() - 0.5);

    res.json({
      success: true,
      exam: { ...exams[0], questions: shuffled }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load exam.' });
  }
};

// @route   POST /api/exams/:examId/submit
// @desc    Submit exam answers
// @access  Private
const submitExam = async (req, res) => {
  const { answers, tabSwitches, violations } = req.body;
  // answers = { questionId: 'a'|'b'|'c'|'d', ... }

  try {
    const [exams] = await db.execute('SELECT * FROM exams WHERE id = ?', [req.params.examId]);
    if (exams.length === 0) return res.status(404).json({ success: false, message: 'Exam not found.' });

    const exam = exams[0];

    const [questions] = await db.execute('SELECT * FROM questions WHERE exam_id = ?', [req.params.examId]);

    let score = 0;
    const results = questions.map((q) => {
      const userAnswer = answers[q.id];
      const correct = userAnswer === q.correct_option;
      if (correct) score += q.marks;
      return {
        questionId: q.id,
        question: q.question_text,
        userAnswer,
        correctAnswer: q.correct_option,
        correct,
        marks: correct ? q.marks : 0
      };
    });

    const passed = score >= exam.passing_marks;
    const submittedAt = new Date();

    const [attempt] = await db.execute(
      `INSERT INTO exam_attempts (user_id, exam_id, score, total_marks, passed, tab_switches, violations, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, exam.id, score, exam.total_marks, passed, tabSwitches || 0, JSON.stringify(violations || []), submittedAt]
    );

    // Award XP for attempt
    const xpEarned = passed ? 150 : 30;
    await db.execute('UPDATE users SET xp_points = xp_points + ? WHERE id = ?', [xpEarned, req.user.id]);

    // Update level
    const [userRows] = await db.execute('SELECT xp_points FROM users WHERE id = ?', [req.user.id]);
    const level = Math.floor(userRows[0].xp_points / 500) + 1;
    await db.execute('UPDATE users SET level = ? WHERE id = ?', [level, req.user.id]);

    // Add notification
    const msg = passed
      ? `🎉 You passed "${exam.title}"! Score: ${score}/${exam.total_marks}. +${xpEarned} XP!`
      : `📝 Exam attempt recorded for "${exam.title}". Score: ${score}/${exam.total_marks}. Keep practicing! +${xpEarned} XP.`;
    await db.execute('INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)', [req.user.id, msg, passed ? 'success' : 'info']);

    res.json({
      success: true,
      result: {
        attemptId: attempt.insertId,
        score,
        totalMarks: exam.total_marks,
        passingMarks: exam.passing_marks,
        passed,
        percentage: Math.round((score / exam.total_marks) * 100),
        xpEarned,
        tabSwitches: tabSwitches || 0,
        detailedResults: results
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to submit exam.' });
  }
};

// @route   GET /api/exams/attempts/my
// @desc    Get user's exam history
// @access  Private
const getMyAttempts = async (req, res) => {
  try {
    const [attempts] = await db.execute(`
      SELECT ea.*, e.title AS exam_title, c.title AS course_title
      FROM exam_attempts ea
      JOIN exams e ON ea.exam_id = e.id
      JOIN courses c ON e.course_id = c.id
      WHERE ea.user_id = ?
      ORDER BY ea.submitted_at DESC
    `, [req.user.id]);

    res.json({ success: true, attempts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch attempts.' });
  }
};

module.exports = { getExam, submitExam, getMyAttempts };