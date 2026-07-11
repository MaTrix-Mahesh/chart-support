const Chat = require('../models/Chat');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const sanitize = require('../utils/sanitize');
const analytics = require('../services/analyticsService');

const getAllChats = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (search) {
    filter.$text = { $search: search };
  }

  const chats = await Chat.find(filter)
    .sort({ lastMessageAt: -1 })
    .populate('assignedTo', 'username name avatar')
    .lean();

  res.json({ success: true, chats });
});

const getChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id)
    .populate('assignedTo', 'username name avatar')
    .populate('messages.senderId', 'username name avatar');

  if (!chat) throw new ApiError(404, 'Chat not found');
  res.json({ success: true, chat });
});

const createChat = asyncHandler(async (req, res) => {
  const customerName = sanitize(req.body.customerName);
  const customerIssue = sanitize(req.body.customerIssue);
  const customerEmail = req.body.customerEmail ? sanitize(req.body.customerEmail) : '';
  const device = req.body.device ? sanitize(req.body.device) : '';

  const chat = await Chat.create({
    customerName,
    customerIssue,
    customerEmail,
    device,
    status: 'waiting',
  });

  analytics.logEvent('ChatCreated', { chatId: chat._id, customerName });
  res.status(201).json({ success: true, chat });
});

const updateChatStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const chat = await Chat.findById(req.params.id);
  if (!chat) throw new ApiError(404, 'Chat not found');

  chat.status = status;
  if (status === 'active' && req.user) {
    chat.assignedTo = req.user._id;
    chat.unreadCount = 0;
  }
  await chat.save();

  analytics.logEvent('ChatStatusUpdated', { chatId: chat._id, status });
  res.json({ success: true, chat });
});

const getChatStats = asyncHandler(async (req, res) => {
  const [active, waiting, closed, total] = await Promise.all([
    Chat.countDocuments({ status: 'active' }),
    Chat.countDocuments({ status: 'waiting' }),
    Chat.countDocuments({ status: 'closed' }),
    Chat.countDocuments(),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const resolvedToday = await Chat.countDocuments({
    status: 'closed',
    updatedAt: { $gte: today },
  });

  res.json({
    success: true,
    stats: { active, waiting, closed, total, resolvedToday },
  });
});

const getNotifications = asyncHandler(async (req, res) => {
  const waitingChats = await Chat.find({ status: 'waiting' })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('customerName customerIssue status createdAt unreadCount')
    .lean();

  const notifications = waitingChats.map((chat) => ({
    id: chat._id,
    type: 'waiting_chat',
    title: `New chat from ${chat.customerName}`,
    message: chat.customerIssue,
    unreadCount: chat.unreadCount,
    createdAt: chat.createdAt,
  }));

  res.json({ success: true, notifications, count: notifications.length });
});

module.exports = {
  getAllChats,
  getChat,
  createChat,
  updateChatStatus,
  getChatStats,
  getNotifications,
};
