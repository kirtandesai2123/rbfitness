const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      member_id: user.member_id,
    },
    process.env.JWT_SECRET || 'rb_fitness_super_secret_jwt_key_2026_gandevi',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

module.exports = { generateToken };
