import { useEffect, useRef, useState } from 'react';
import { Send, Paperclip, Smile } from 'lucide-react';
import MessageBubble from './MessageBubble';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { useSocket } from '../context/SocketContext';
import { getSocket } from '../services/socket';

const ChatWindow = ({
  chatId,
  chat,
  messages,
  loading,
  onSendMessage,
  connectionStatus,
}) => {
  const [input, setInput] = useState('');
  const [typingUser, setTypingUser] = useState(null);
  const scrollRef = useRef(null);
  const typingTimeout = useRef(null);
  const { emitTyping, emitStopTyping, markRead } = useSocket();

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!chatId || !messages?.length) return;
    const unreadIds = messages
      .filter((m) => !m.read && m.sender === 'customer')
      .map((m) => m.id || m._id);
    if (unreadIds.length) markRead(chatId, unreadIds);
  }, [chatId, messages, markRead]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !chatId) return undefined;

    const onTyping = ({ chatId: id, username }) => {
      if (id === chatId) setTypingUser(username || 'Someone');
    };
    const onStopTyping = ({ chatId: id }) => {
      if (id === chatId) setTypingUser(null);
    };

    socket.on('typing', onTyping);
    socket.on('stopTyping', onStopTyping);

    return () => {
      socket.off('typing', onTyping);
      socket.off('stopTyping', onStopTyping);
    };
  }, [chatId]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);
    if (value.trim()) {
      emitTyping(chatId);
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => emitStopTyping(chatId), 1500);
    } else {
      emitStopTyping(chatId);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
    emitStopTyping(chatId);
  };

  const renderStatus = () => {
    const map = {
      connecting: { text: 'Connecting…', color: 'text-amber-500' },
      connected: { text: 'Connected', color: 'text-emerald-500' },
      disconnected: { text: 'Reconnecting…', color: 'text-red-500' },
    };
    const status = map[connectionStatus] || map.disconnected;
    return <p className={`text-xs font-medium ${status.color}`}>{status.text}</p>;
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            {chat?.customerName || `Chat`}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {chat?.customerIssue || `ID: ${chatId?.slice(-8)}`}
          </p>
          {renderStatus()}
        </div>
        <div className="flex gap-1">
          <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Emoji">
            <Smile size={18} />
          </button>
          <button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Attachment">
            <Paperclip size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-4">
        {loading && <LoadingSpinner />}
        {!loading && !messages?.length && (
          <EmptyState
            title="No messages yet"
            subtitle="Start the conversation with your customer."
          />
        )}
        {messages?.map((msg) => (
          <MessageBubble
            key={msg.id || msg._id}
            message={msg}
            isOwn={msg.sender === 'agent'}
          />
        ))}
        {typingUser && (
          <p className="text-xs italic text-slate-500 animate-pulse">{typingUser} is typing…</p>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type a message…"
            value={input}
            onChange={handleInputChange}
            disabled={connectionStatus !== 'connected'}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            aria-label="Message input"
          />
          <button
            type="submit"
            disabled={!input.trim() || connectionStatus !== 'connected'}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send size={16} />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatWindow;
