import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, CheckCircle } from 'lucide-react';
import ErrorCard from '../components/ErrorCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { chatApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { getSocket } from '../services/socket';

const statusStyles = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  waiting: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  closed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

const LiveChatsPage = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const { connected } = useSocket();

  const fetchChats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await chatApi.getAll(params);
      setChats(data.chats || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load chats');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onChatUpdated = () => fetchChats();
    socket.on('chatUpdated', onChatUpdated);
    socket.on('newMessage', onChatUpdated);

    return () => {
      socket.off('chatUpdated', onChatUpdated);
      socket.off('newMessage', onChatUpdated);
    };
  }, [fetchChats]);

  const filters = [
    { key: 'all', label: 'All', icon: MessageSquare },
    { key: 'active', label: 'Active', icon: CheckCircle },
    { key: 'waiting', label: 'Waiting', icon: Clock },
    { key: 'closed', label: 'Closed', icon: CheckCircle },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Live Chats</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {connected ? 'Connected to real-time updates' : 'Reconnecting...'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => {
            const Icon = f.icon;
            const isActive = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                    : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Icon size={16} />
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={fetchChats} />
      ) : loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : chats.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <MessageSquare className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">No chats found</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {filter === 'all' ? 'Waiting for customers to start a conversation.' : `No ${filter} chats available.`}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50">
                {['Customer', 'Device', 'Issue', 'Status', 'Last Updated', 'Action'].map((head) => (
                  <th
                    key={head}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {chats.map((row) => (
                <tr key={row._id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                    {row.customerName}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{row.device || '—'}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                    {row.customerIssue}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        statusStyles[row.status] || statusStyles.waiting
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                    {new Date(row.lastMessageAt || row.updatedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/chat/${row._id}`}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default LiveChatsPage;