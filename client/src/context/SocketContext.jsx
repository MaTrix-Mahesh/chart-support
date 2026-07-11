import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getSocket, connectSocket } from '../services/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!isAuthenticated || !token) return undefined;

    const socket = connectSocket(token);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onOnlineUsers = ({ users }) => setOnlineUsers(users || []);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('onlineUsers', onOnlineUsers);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('onlineUsers', onOnlineUsers);
    };
  }, [isAuthenticated, token]);

  const joinRoom = useCallback((chatId) => {
    getSocket()?.emit('joinRoom', { chatId });
  }, []);

  const leaveRoom = useCallback((chatId) => {
    getSocket()?.emit('leaveRoom', { chatId });
  }, []);

  const sendMessage = useCallback((chatId, content) => {
    getSocket()?.emit('sendMessage', { chatId, sender: 'agent', content });
  }, []);

  const emitTyping = useCallback((chatId) => {
    getSocket()?.emit('typing', { chatId });
  }, []);

  const emitStopTyping = useCallback((chatId) => {
    getSocket()?.emit('stopTyping', { chatId });
  }, []);

  const markRead = useCallback((chatId, messageIds) => {
    getSocket()?.emit('markRead', { chatId, messageIds });
  }, []);

  return (
    <SocketContext.Provider
      value={{
        connected,
        onlineUsers,
        socket: getSocket(),
        joinRoom,
        leaveRoom,
        sendMessage,
        emitTyping,
        emitStopTyping,
        markRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
};
