const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
      enum: ['customer', 'agent', 'system'],
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    read: {
      type: Boolean,
      default: false,
    },
    delivered: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    deliveredAt: Date,
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    customerIssue: {
      type: String,
      required: true,
      trim: true,
    },
    device: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'closed'],
      default: 'waiting',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    messages: [messageSchema],
    unreadCount: {
      type: Number,
      default: 0,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

chatSchema.index({ status: 1, lastMessageAt: -1 });
chatSchema.index({ customerName: 'text', customerIssue: 'text' });

chatSchema.methods.addMessage = function addMessage({ sender, senderId, content }) {
  const message = {
    sender,
    senderId: senderId || null,
    content,
    read: false,
    delivered: false,
  };
  this.messages.push(message);
  this.lastMessageAt = new Date();
  if (sender === 'customer') {
    this.unreadCount += 1;
  }
  return this.messages[this.messages.length - 1];
};

module.exports = mongoose.model('Chat', chatSchema);
