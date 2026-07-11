import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import ChatWindow from '../components/ChatWindow';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorCard from '../components/ErrorCard';
import { chatApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { getSocket } from '../services/socket';

const normalizeMessage = (msg) => ({
  id: msg.id || msg._id,
  sender: msg.sender,
  content: msg.content || msg.text,
  read: msg.read,
  delivered: msg.delivered,
  timestamp: msg.timestamp || msg.createdAt,
});

const ChatPage = () => {
  const { chatId } = useParams();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { connected, joinRoom, leaveRoom, sendMessage } = useSocket();

  const connectionStatus = connected ? 'connected' : loading ? 'connecting' : 'disconnected';

  const fetchChat = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await chatApi.getById(chatId);
      setChat(data.chat);
      setMessages((data.chat.messages || []).map(normalizeMessage));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load chat');
    } finally {
      setLoading(false);
    }
  }, [chatId]);

  useEffect(() => {
    fetchChat();
  }, [fetchChat]);

  useEffect(() => {
    if (!chatId || !connected) return undefined;

    joinRoom(chatId);
    const socket = getSocket();
    if (!socket) return undefined;

    const onRoomJoined = ({ messages: roomMessages }) => {
      if (roomMessages?.length) {
        setMessages(roomMessages.map(normalizeMessage));
      }
    };

    const onNewMessage = ({ chatId: id, message }) => {
      if (id !== chatId) return;
      setMessages((prev) => {
        const exists = prev.some((m) => (m.id || m._id) === (message.id || message._id));
        if (exists) return prev;
        return [...prev, normalizeMessage(message)];
      });
    };

    const onMessagesRead = ({ chatId: id }) => {
      if (id !== chatId) return;
      setMessages((prev) =>
        prev.map((m) => (m.sender === 'agent' ? { ...m, read: true, delivered: true } : m))
      );
    };

    socket.on('roomJoined', onRoomJoined);
    socket.on('newMessage', onNewMessage);
    socket.on('messagesRead', onMessagesRead);

    return () => {
      leaveRoom(chatId);
      socket.off('roomJoined', onRoomJoined);
      socket.off('newMessage', onNewMessage);
      socket.off('messagesRead', onMessagesRead);
    };
  }, [chatId, connected, joinRoom, leaveRoom]);

  const handleSendMessage = (content) => {
    if (!connected) {
      toast.error('Not connected to server');
      return;
    }
    sendMessage(chatId, content);
  };

  if (loading && !chat) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return <ErrorCard message={error} onRetry={fetchChat} />;
  }

  return (
    <ChatWindow
      chatId={chatId}
      chat={chat}
      messages={messages}
      loading={loading}
      onSendMessage={handleSendMessage}
      connectionStatus={connectionStatus}
    />
  );
};

export default ChatPage;
