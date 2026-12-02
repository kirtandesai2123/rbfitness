const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const pool = require('../config/db');
const dataStore = require('../utils/dataStore');
const { generateToken } = require('../utils/token');

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const cleanEmail = email.toLowerCase().trim();

    let user = null;

    // Try PostgreSQL first
    try {
      const result = await pool.query('SELECT * FROM users WHERE email = $1', [cleanEmail]);
      if (result.rows.length > 0) {
        user = result.rows[0];
      }
    } catch (dbErr) {
      // PostgreSQL is offline, fall back to MySQL / fileDb
    }

    // Fallback to MySQL / fileDb via dataStore
    if (!user) {
      user = await dataStore.findUserByEmail(cleanEmail);
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Verify password strictly via bcrypt hash
    let isMatch = false;
    if (user.password_hash) {
      isMatch = await bcrypt.compare(password, user.password_hash);
    }

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access restricted to RB Fitness administration.' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res) => {
  if (req.user) {
    const { password_hash, ...safeUser } = req.user;
    return res.json({ user: safeUser });
  }
  res.json({ user: req.user });
};
