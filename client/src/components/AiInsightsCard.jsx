import { useState } from 'react';
import { Sparkles, RefreshCw, AlertCircle, CheckCircle2, Lightbulb } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi } from '../services/api';

const AiInsightsCard = ({ chartTitle, chartType = 'bar', data = [] }) => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!data || data.length === 0) {
      toast.error('No chart data available to analyze');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await aiApi.getInsights({
        chartTitle,
        chartType,
        data,
      });

      if (res.data?.success && res.data?.data) {
        setInsights(res.data.data);
        toast.success('AI insights generated successfully');
      } else {
        const msg = res.data?.message || 'Unable to generate insights';
        setError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const status = err.response?.status;
      let errMsg = err.response?.data?.message || 'Failed to generate AI insights';
      if (status === 429) {
        errMsg = 'Too many requests. Please wait a moment and try again.';
      } else if (status === 401) {
        errMsg = 'Please log in to use AI insights.';
      } else if (!err.response) {
        errMsg = 'Unable to connect to the server.';
      }
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/30 p-6 shadow-sm transition-all dark:border-indigo-900/30 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20 dark:bg-indigo-500">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">AI Chart Insights</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Automated analytical commentary</p>
          </div>
        </div>

        {insights && !loading && (
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-100/50 dark:text-indigo-400 dark:hover:bg-indigo-900/30"
          >
            <RefreshCw size={14} />
            <span>Re-analyze</span>
          </button>
        )}
      </div>

      {!insights && !loading && !error && (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-indigo-200 bg-white/60 p-6 text-center dark:border-indigo-800/40 dark:bg-slate-800/40">
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
            Get instant trends, observations, and recommendations for <span className="font-semibold">{chartTitle}</span>.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={!data || data.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 hover:shadow-indigo-600/35 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles size={16} />
            <span>Generate AI Insights</span>
          </button>
        </div>
      )}

      {loading && (
        <div className="mt-4 flex flex-col items-center justify-center py-8">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/30" />
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent dark:border-indigo-400" />
          </div>
          <p className="mt-4 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Generating insights...
          </p>
          <p className="text-xs text-slate-400">Analyzing metrics with Gemini AI</p>
        </div>
      )}

      {error && !loading && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50/50 p-4 dark:border-red-900/30 dark:bg-red-950/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
              <button
                type="button"
                onClick={handleGenerate}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-700 underline hover:text-red-800 dark:text-red-400"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {insights && !loading && (
        <div className="mt-4 space-y-4 animate-fade-in">
          {/* Summary */}
          <div className="rounded-xl bg-white/80 p-4 shadow-sm dark:bg-slate-800/80">
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Summary
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{insights.summary}</p>
          </div>

          {/* Key Insights */}
          {insights.insights && insights.insights.length > 0 && (
            <div className="rounded-xl bg-white/80 p-4 shadow-sm dark:bg-slate-800/80">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Key Insights
              </h4>
              <ul className="space-y-2">
                {insights.insights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendation */}
          {insights.recommendation && (
            <div className="rounded-xl border border-amber-200/60 bg-amber-50/60 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
              <div className="flex items-start gap-2.5">
                <Lightbulb size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Recommendation
                  </h4>
                  <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">
                    {insights.recommendation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiInsightsCard;
