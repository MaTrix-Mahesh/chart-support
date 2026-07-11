import { Link } from 'react-router-dom';
import { Check, CheckCheck } from 'lucide-react';
import DOMPurify from 'dompurify';

const MessageBubble = ({ message, isOwn, showTimestamp = true, showStatus = true }) => {
  const content = DOMPurify.sanitize(message.content || message.text || '');

  const statusIcon = () => {
    if (!showStatus || !isOwn) return null;
    if (message.read) return <CheckCheck size={12} className="text-indigo-400" />;
    if (message.delivered) return <CheckCheck size={12} className="text-slate-400" />;
    return <Check size={12} className="text-slate-400" />;
  };

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} mb-3 animate-slide-up`}>
      <div
        className={`max-w-[75%] break-words rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
          isOwn
            ? 'rounded-br-md bg-indigo-600 text-white'
            : 'rounded-bl-md bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100'
        }`}
      >
        {content}
      </div>
      <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
        {showTimestamp && (
          <span>
            {new Date(message.timestamp || message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
        {statusIcon()}
      </div>
    </div>
  );
};

export default MessageBubble;
