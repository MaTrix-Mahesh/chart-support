const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const analytics = require('../services/analyticsService');
const {
  generateAccessToken,
  generateRefreshToken,
} = require('../services/tokenService');

const register = asyncHandler(async (req, res) => {
  const { username, email, password, name } = req.body;

  const exists = await User.findOne({
    $or: [{ username }, { email }],
  });
  if (exists) {
    throw new ApiError(409, 'Username or email already exists');
  }

  const user = await User.create({ username, email, password, name });
  const refreshToken = generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save();

  const token = generateAccessToken({ id: user._id, username: user.username, role: user.role });
  analytics.logEvent('UserRegistered', { userId: user._id, username });

  res.status(201).json({
    success: true,
    token,
    refreshToken,
    user: user.toPublicJSON(),
  });
});

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({
    $or: [{ username }, { email: username }],
  }).select('+password +refreshToken');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const refreshToken = generateRefreshToken();
  user.refreshToken = refreshToken;
  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();

  const token = generateAccessToken({ id: user._id, username: user.username, role: user.role });
  analytics.logEvent('UserLogin', { userId: user._id, username: user.username });

  res.json({
    success: true,
    token,
    refreshToken,
    user: user.toPublicJSON(),
  });
});

const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+refreshToken');
  if (user) {
    user.refreshToken = null;
    user.isOnline = false;
    user.lastSeen = new Date();
    await user.save();
  }
  analytics.logEvent('UserLogout', { userId: req.user._id });
  res.json({ success: true, message: 'Logged out successfully' });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toPublicJSON() });
});

const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) throw new ApiError(400, 'Refresh token required');

  const user = await User.findOne({ refreshToken: token }).select('+refreshToken');
  if (!user) throw new ApiError(401, 'Invalid refresh token');

  const newRefreshToken = generateRefreshToken();
  user.refreshToken = newRefreshToken;
  await user.save();

  const accessToken = generateAccessToken({
    id: user._id,
    username: user.username,
    role: user.role,
  });

  res.json({
    success: true,
    token: accessToken,
    refreshToken: newRefreshToken,
    user: user.toPublicJSON(),
  });
});

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  refreshToken,
};
