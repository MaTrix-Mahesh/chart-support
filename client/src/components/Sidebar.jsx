import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';

const items = [
  { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Live Chats', to: '/chats', icon: MessageSquare },
  { name: 'Customers', to: '/customers', icon: Users },
  { name: 'Analytics', to: '/analytics', icon: BarChart3 },
  { name: 'Settings', to: '/settings', icon: Settings },
];

const Sidebar = ({ mobileOpen, onClose }) => {
  const location = useLocation();

  const content = (
    <nav className="space-y-1 p-4">
      <div className="mb-6 px-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Chart Support</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Repair Shop Console</p>
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to || (item.to === '/chats' && location.pathname.startsWith('/chat/'));
        return (
          <Link
            key={item.name}
            to={item.to}
            onClick={onClose}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Icon size={18} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-end p-2 md:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>
        {content}
      </aside>
    </>
  );
};

export default Sidebar;