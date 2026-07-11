import { Toaster } from 'react-hot-toast';

const ToastProvider = () => (
  <Toaster
    position="top-right"
    toastOptions={{
      duration: 3500,
      className: 'dark:!bg-slate-800 dark:!text-slate-100',
      style: { borderRadius: '12px', padding: '12px 16px' },
      success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
      error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
    }}
  />
);

export default ToastProvider;
