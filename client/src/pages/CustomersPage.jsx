import { useEffect, useState, useCallback } from 'react';
import { Users, Mail, Wrench } from 'lucide-react';
import ErrorCard from '../components/ErrorCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { chatApi } from '../services/api';
import { getSocket } from '../services/socket';

const CustomersPage = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await chatApi.getAll();
      setChats(data.chats || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onChatUpdated = () => fetchCustomers();
    socket.on('chatUpdated', onChatUpdated);
    socket.on('newMessage', onChatUpdated);

    return () => {
      socket.off('chatUpdated', onChatUpdated);
      socket.off('newMessage', onChatUpdated);
    };
  }, [fetchCustomers]);

  // Group chats by customer email/name to show unique customers
  const customers = [];
  const seen = new Set();
  chats.forEach((chat) => {
    const key = chat.customerEmail || chat.customerName;
    if (seen.has(key)) return;
    seen.add(key);
    customers.push({
      name: chat.customerName,
      email: chat.customerEmail || '—',
      device: chat.device || '—',
      issue: chat.customerIssue,
      status: chat.status,
      lastActive: chat.lastMessageAt || chat.updatedAt,
      chatId: chat._id,
    });
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Customers</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {customers.length} unique customer{customers.length === 1 ? '' : 's'}
        </p>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={fetchCustomers} />
      ) : loading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <Users className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">No customers yet</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Customers will appear here when they start a chat.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {customers.map((customer) => (
            <div
              key={customer.chatId}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  <Users size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-slate-900 dark:text-white">{customer.name}</h3>
                  <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Mail size={12} />
                    <span className="truncate">{customer.email}</span>
                  </p>
                </div>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    customer.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : customer.status === 'waiting'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {customer.status}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Wrench size={14} className="text-slate-400" />
                  {customer.device}
                </p>
                <p className="line-clamp-2 text-slate-500 dark:text-slate-400">{customer.issue}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  Last active: {new Date(customer.lastActive).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomersPage;