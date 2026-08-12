import { useEffect, useState, useCallback } from 'react';
import { MessageSquare, Clock, CheckCircle, Wifi } from 'lucide-react';
import StatisticCard from '../components/StatisticCard';
import RecentConversationsTable from '../components/RecentConversationsTable';
import ErrorCard from '../components/ErrorCard';
import AiInsightsCard from '../components/AiInsightsCard';
import { chatApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { getSocket } from '../services/socket';

const DashboardPage = () => {
  const [conversations, setConversations] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { connected } = useSocket();

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [chatsRes, statsRes] = await Promise.all([
        chatApi.getAll(),
        chatApi.getStats(),
      ]);
      setConversations(chatsRes.data.chats || []);
      setStats(statsRes.data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onChatUpdated = () => fetchData();
    socket.on('chatUpdated', onChatUpdated);
    socket.on('newMessage', onChatUpdated);

    return () => {
      socket.off('chatUpdated', onChatUpdated);
      socket.off('newMessage', onChatUpdated);
    };
  }, [fetchData]);

  const statCards = [
    {
      title: 'Active Chats',
      value: stats?.active ?? '—',
      icon: <MessageSquare size={22} />,
    },
    {
      title: 'Waiting Customers',
      value: stats?.waiting ?? '—',
      icon: <Clock size={22} />,
    },
    {
      title: 'Resolved Today',
      value: stats?.resolvedToday ?? '—',
      icon: <CheckCircle size={22} />,
    },
    {
      title: 'Connection',
      value: connected ? 'Online' : 'Offline',
      icon: <Wifi size={22} />,
    },
  ];

  const aiChartData = [
    { label: 'Active Chats', value: stats?.active ?? 0 },
    { label: 'Waiting Customers', value: stats?.waiting ?? 0 },
    { label: 'Closed Chats', value: stats?.closed ?? 0 },
    { label: 'Resolved Today', value: stats?.resolvedToday ?? 0 },
    { label: 'Total Conversations', value: conversations.length },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Monitor live support conversations</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <StatisticCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            loading={loading}
          />
        ))}
      </div>

      {!loading && stats && (
        <AiInsightsCard
          chartTitle="Live Support Dashboard Overview"
          chartType="bar"
          data={aiChartData}
        />
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
          Recent Conversations
        </h2>
        {error ? (
          <ErrorCard message={error} onRetry={fetchData} />
        ) : (
          <RecentConversationsTable data={conversations} loading={loading} />
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
