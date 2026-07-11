import { MessageSquareOff } from 'lucide-react';

const EmptyState = ({ title, subtitle, icon: Icon = MessageSquareOff }) => (
  <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
    <div className="mb-4 rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
      <Icon className="h-12 w-12 text-slate-400" />
    </div>
    <h2 className="mb-2 text-xl font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
    {subtitle && <p className="max-w-md text-center text-slate-500 dark:text-slate-400">{subtitle}</p>}
  </div>
);

export default EmptyState;
