const jwt = require('jsonwebtoken');
const config = require('../config/env');
const Chat = require('../models/Chat');
const User = require('../models/User');
const sanitize = require('../utils/sanitize');
const analytics = require('../services/analyticsService');

const onlineUsers = new Map();

module.exports = function initSocket(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      socket.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error('Authentication failed'));
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Authentication failed'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    if (socket.user) {
      socket.user.isOnline = true;
      socket.user.lastSeen = new Date();
      await socket.user.save();

      onlineUsers.set(socket.user._id.toString(), {
        socketId: socket.id,
        user: socket.user.toPublicJSON(),
      });

      io.emit('onlineUsers', {
        users: Array.from(onlineUsers.values()).map((u) => u.user),
        count: onlineUsers.size,
      });
    }

    socket.on('joinRoom', async ({ chatId }) => {
      if (!chatId) return;

      const chat = await Chat.findById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat not found' });
        return;
      }

      socket.join(chatId);

      if (socket.user && chat.status === 'waiting') {
        chat.status = 'active';
        chat.assignedTo = socket.user._id;
        chat.unreadCount = 0;
        await chat.save();
        io.emit('chatUpdated', { chat });
      }

      socket.emit('roomJoined', {
        chatId,
        userId: socket.user?._id,
        messages: chat.messages,
      });

      analytics.logEvent('RoomJoined', { chatId, userId: socket.user?._id });
    });

    socket.on('leaveRoom', ({ chatId }) => {
      if (!chatId) return;
      socket.leave(chatId);
      socket.to(chatId).emit('roomLeft', { chatId, userId: socket.user?._id });
    });

    socket.on('sendMessage', async ({ chatId, sender, content }) => {
      if (!chatId || !content?.trim()) return;

      const chat = await Chat.findById(chatId);
      if (!chat) {
        socket.emit('error', { message: 'Chat not found' });
        return;
      }

      const resolvedSender = sender || (socket.user ? 'agent' : 'customer');
      const cleanContent = sanitize(content.trim());

      const message = chat.addMessage({
        sender: resolvedSender,
        senderId: socket.user?._id,
        content: cleanContent,
      });

      await chat.save();
      const savedMessage = chat.messages[chat.messages.length - 1];

      io.to(chatId).emit('newMessage', {
        chatId,
        message: {
          id: savedMessage._id,
          sender: savedMessage.sender,
          senderId: savedMessage.senderId,
          content: savedMessage.content,
          read: savedMessage.read,
          delivered: true,
          timestamp: savedMessage.createdAt,
        },
      });

      io.emit('chatUpdated', { chat: { _id: chat._id, status: chat.status, lastMessageAt: chat.lastMessageAt } });
      analytics.logEvent('MessageSent', { chatId, sender: resolvedSender });
    });

    socket.on('typing', ({ chatId }) => {
      if (!chatId) return;
      socket.to(chatId).emit('typing', {
        chatId,
        userId: socket.user?._id,
        username: socket.user?.username || 'Customer',
      });
    });

    socket.on('stopTyping', ({ chatId }) => {
      if (!chatId) return;
      socket.to(chatId).emit('stopTyping', {
        chatId,
        userId: socket.user?._id,
      });
    });

    socket.on('markRead', async ({ chatId, messageIds }) => {
      if (!chatId) return;

      const chat = await Chat.findById(chatId);
      if (!chat) return;

      let updated = false;
      chat.messages.forEach((msg) => {
        const shouldMark = !messageIds?.length || messageIds.includes(msg._id.toString());
        if (shouldMark && !msg.read) {
          msg.read = true;
          msg.readAt = new Date();
          updated = true;
        }
      });

      if (updated) {
        chat.unreadCount = chat.messages.filter((m) => !m.read && m.sender === 'customer').length;
        await chat.save();
        io.to(chatId).emit('messagesRead', { chatId, messageIds, readBy: socket.user?._id });
      }
    });

    socket.on('markDelivered', async ({ chatId, messageIds }) => {
      if (!chatId) return;

      const chat = await Chat.findById(chatId);
      if (!chat) return;

      chat.messages.forEach((msg) => {
        const shouldMark = !messageIds?.length || messageIds.includes(msg._id.toString());
        if (shouldMark && !msg.delivered) {
          msg.delivered = true;
          msg.deliveredAt = new Date();
        }
      });

      await chat.save();
      io.to(chatId).emit('messagesDelivered', { chatId, messageIds });
    });

    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);

      if (socket.user) {
        onlineUsers.delete(socket.user._id.toString());
        socket.user.isOnline = false;
        socket.user.lastSeen = new Date();
        await socket.user.save();

        io.emit('onlineUsers', {
          users: Array.from(onlineUsers.values()).map((u) => u.user),
          count: onlineUsers.size,
        });
      }
    });
  });
};
