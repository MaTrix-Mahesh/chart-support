import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorCard = ({ message, onRetry }) => (
  <div className="flex flex-col items-center rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/50 dark:bg-slate-900">
    <AlertCircle className="mb-4 h-12 w-12 text-red-500" />
    <p className="mb-4 text-center text-slate-800 dark:text-slate-100">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
      >
        <RefreshCw size={16} />
        Retry
      </button>
    )}
  </div>
);

export default ErrorCard;
