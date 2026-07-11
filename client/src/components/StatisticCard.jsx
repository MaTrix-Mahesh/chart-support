const StatisticCard = ({ title, value, icon, trend, loading }) => (
  <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
    <div className="flex items-center gap-4">
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 transition group-hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400">
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
        {loading ? (
          <div className="mt-2 h-7 w-16 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        ) : (
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        )}
        {trend && <p className="mt-1 text-xs text-emerald-600">{trend}</p>}
      </div>
    </div>
  </div>
);

export default StatisticCard;
