const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const sanitize = require('../utils/sanitize');

const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar, email } = req.body;
  const user = await User.findById(req.user._id);

  if (email && email !== user.email) {
    const emailTaken = await User.findOne({ email });
    if (emailTaken) throw new ApiError(409, 'Email already in use');
    user.email = email;
  }

  if (name !== undefined) user.name = sanitize(name);
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();
  res.json({ success: true, user: user.toPublicJSON() });
});

const getOnlineUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ isOnline: true }).select('username name avatar role isOnline lastSeen');
  res.json({
    success: true,
    users: users.map((u) => u.toPublicJSON()),
  });
});

module.exports = { updateProfile, getOnlineUsers };
