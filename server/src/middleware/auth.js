const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const dataStore = require('../utils/dataStore');
const { getJwtSecret } = require('../config/secrets');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());

    let user = null;
    try {
      const result = await pool.query('SELECT id, email, name, role FROM users WHERE id = $1', [
        decoded.id,
      ]);
      if (result.rows.length > 0) user = result.rows[0];
    } catch (e) {
      // Postgres offline
    }

    if (!user) {
      user = await dataStore.findUserById(decoded.id);
      if (!user && decoded.email) {
        user = await dataStore.findUserByEmail(decoded.email);
      }
    }

    // If still not found in fileDb, rely on valid JWT payload
    if (!user && decoded.email) {
      user = {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name || 'User',
        role: decoded.role || 'customer',
      };
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    next(err);
  }
};

module.exports = authMiddleware;
