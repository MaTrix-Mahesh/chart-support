import { Link } from 'react-router-dom';
import EmptyState from './EmptyState';

const statusStyles = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  waiting: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  closed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

const RecentConversationsTable = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <EmptyState
        title="No conversations yet"
        subtitle="Waiting for customers to initiate support chats."
      />
    );
  }

  return (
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
          {data.map((row) => (
            <tr key={row.id || row._id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-100">
                {row.customer || row.customerName}
              </td>
              <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{row.device || '—'}</td>
              <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {row.issue || row.customerIssue}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    statusStyles[row.status?.toLowerCase()] || statusStyles.waiting
                  }`}
                >
                  {row.status}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                {new Date(row.updated || row.lastMessageAt || row.updatedAt).toLocaleString()}
              </td>
              <td className="px-4 py-3">
                <Link
                  to={`/chat/${row.id || row._id}`}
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
  );
};

export default RecentConversationsTable;
