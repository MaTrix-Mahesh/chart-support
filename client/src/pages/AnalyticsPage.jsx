import { useEffect, useState, useCallback } from 'react';
import { BarChart3, MessageSquare, Clock, CheckCircle, TrendingUp, Users } from 'lucide-react';
import StatisticCard from '../components/StatisticCard';
import ErrorCard from '../components/ErrorCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AiInsightsCard from '../components/AiInsightsCard';
import { chatApi } from '../services/api';
import { getSocket } from '../services/socket';

const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, chatsRes] = await Promise.all([
        chatApi.getStats(),
        chatApi.getAll(),
      ]);
      setStats(statsRes.data.stats);
      setChats(chatsRes.data.chats || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load analytics');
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

  const totalMessages = chats.reduce((sum, chat) => sum + (chat.messages?.length || 0), 0);
  const avgMessagesPerChat = chats.length > 0 ? (totalMessages / chats.length).toFixed(1) : '0';
  const resolutionRate = stats?.total > 0 ? Math.round((stats.closed / stats.total) * 100) : 0;

  const statCards = [
    {
      title: 'Total Chats',
      value: stats?.total ?? '—',
      icon: <MessageSquare size={22} />,
    },
    {
      title: 'Active Now',
      value: stats?.active ?? '—',
      icon: <TrendingUp size={22} />,
    },
    {
      title: 'Waiting',
      value: stats?.waiting ?? '—',
      icon: <Clock size={22} />,
    },
    {
      title: 'Resolved Today',
      value: stats?.resolvedToday ?? '—',
      icon: <CheckCircle size={22} />,
    },
    {
      title: 'Total Messages',
      value: totalMessages,
      icon: <BarChart3 size={22} />,
    },
    {
      title: 'Avg Msgs/Chat',
      value: avgMessagesPerChat,
      icon: <Users size={22} />,
    },
  ];

  const aiChartData = [
    { label: 'Active Chats', value: stats?.active ?? 0 },
    { label: 'Waiting Customers', value: stats?.waiting ?? 0 },
    { label: 'Closed Chats', value: stats?.closed ?? 0 },
    { label: 'Resolved Today', value: stats?.resolvedToday ?? 0 },
    { label: 'Total Messages', value: totalMessages },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Support performance metrics</p>
      </div>

      {error ? (
        <ErrorCard message={error} onRetry={fetchData} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Resolution Rate</h3>
              {loading ? (
                <div className="h-8 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              ) : (
                <div className="flex items-center gap-4">
                  <div className="relative h-24 w-24">
                    <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" strokeWidth="10" className="stroke-slate-200 dark:stroke-slate-700" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={`${resolutionRate * 2.64} 264`}
                        className="stroke-indigo-600"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-slate-900 dark:text-white">
                      {resolutionRate}%
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-emerald-600">{stats?.closed ?? 0}</span> closed
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-amber-600">{stats?.waiting ?? 0}</span> waiting
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-indigo-600">{stats?.active ?? 0}</span> active
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">Chat Status Distribution</h3>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-6 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: 'Active', value: stats?.active ?? 0, color: 'bg-emerald-500' },
                    { label: 'Waiting', value: stats?.waiting ?? 0, color: 'bg-amber-500' },
                    { label: 'Closed', value: stats?.closed ?? 0, color: 'bg-slate-400' },
                  ].map((item) => {
                    const pct = stats?.total > 0 ? Math.round((item.value / stats.total) * 100) : 0;
                    return (
                      <div key={item.label}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                          <span className="font-medium text-slate-800 dark:text-slate-100">{item.value}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${item.color} transition-all duration-500`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <AiInsightsCard
            chartTitle="Support Performance & Metrics"
            chartType="bar"
            data={aiChartData}
          />
        </>
      )}
    </div>
  );
};

export default AnalyticsPage;