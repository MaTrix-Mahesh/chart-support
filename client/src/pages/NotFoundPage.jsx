import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-4">
      <div className="animate-fade-in text-center">
        <h1 className="text-7xl font-bold text-indigo-600 dark:text-indigo-400">404</h1>
        <p className="mt-4 text-xl text-slate-600 dark:text-slate-300">Page Not Found</p>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you are looking for does not exist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <Home size={16} />
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
