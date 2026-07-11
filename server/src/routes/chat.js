const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const { auth } = require('../middlewares/auth');
const {
  getAllChats,
  getChat,
  createChat,
  updateChatStatus,
  getChatStats,
  getNotifications,
} = require('../controllers/chatController');

const router = express.Router();

// Public: customer can start a chat
router.post(
  '/',
  [
    body('customerName').trim().notEmpty().withMessage('Customer name required'),
    body('customerIssue').trim().notEmpty().withMessage('Customer issue required'),
    body('customerEmail').optional().trim().isEmail(),
    body('device').optional().trim(),
  ],
  validate,
  createChat
);

router.use(auth);

router.get('/stats', getChatStats);
router.get('/notifications', getNotifications);
router.get('/', getAllChats);
router.get('/:id', getChat);
router.patch(
  '/:id/status',
  [body('status').isIn(['active', 'waiting', 'closed']).withMessage('Invalid status')],
  validate,
  updateChatStatus
);

module.exports = router;
