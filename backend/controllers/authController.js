const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
  }

  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    const userId = result.insertId;
    const token = generateToken(userId);

    // Add welcome notification
    await db.execute(
      'INSERT INTO notifications (user_id, message, type) VALUES (?, ?, ?)',
      [userId, `Welcome to IVEE, ${name}! Start exploring courses and level up your skills. 🚀`, 'welcome']
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: { id: userId, name, email, role: 'student', xp_points: 0, level: 1 }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password.' });
  }

  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Update last login and streak
    const today = new Date().toISOString().split('T')[0];
    const lastLogin = user.last_login ? user.last_login.toISOString().split('T')[0] : null;
    let newStreak = user.streak;

    if (lastLogin) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      if (lastLogin === yesterday) newStreak += 1;
      else if (lastLogin !== today) newStreak = 1;
    } else {
      newStreak = 1;
    }

    await db.execute('UPDATE users SET last_login = ?, streak = ? WHERE id = ?', [today, newStreak, user.id]);

    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        xp_points: user.xp_points,
        level: user.level,
        streak: newStreak,
        avatar: user.avatar,
        bio: user.bio
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
const getMe = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, role, xp_points, level, streak, avatar, bio, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ success: true, user: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch user.' });
  }
};

// @route   PUT /api/auth/profile
// @desc    Update profile
// @access  Private
const updateProfile = async (req, res) => {
  const { name, bio } = req.body;
  try {
    await db.execute('UPDATE users SET name = ?, bio = ? WHERE id = ?', [name, bio, req.user.id]);
    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not update profile.' });
  }
};

module.exports = { register, login, getMe, updateProfile };