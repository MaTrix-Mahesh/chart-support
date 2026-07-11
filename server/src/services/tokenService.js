const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/env');

const generateAccessToken = (payload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

const generateRefreshToken = () => crypto.randomBytes(40).toString('hex');

const verifyAccessToken = (token) => jwt.verify(token, config.jwtSecret);

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
};
