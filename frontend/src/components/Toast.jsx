import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../utils/cn';

const styles = {
  success: { icon: CheckCircle2, cls: 'text-emerald-600' },
  error: { icon: AlertCircle, cls: 'text-rose-600' },
  warning: { icon: AlertCircle, cls: 'text-amber-600' },
  info: { icon: Info, cls: 'text-fleet' },
};

const Toast = ({ snackbar, onClose, duration = 3000 }) => {
  const { open, message, severity = 'info' } = snackbar || {};

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => onClose && onClose(), duration);
    return () => clearTimeout(t);
  }, [open, duration, onClose]);

  if (!open || !message) return null;

  const meta = styles[severity] || styles.info;
  const Icon = meta.icon;

  return (
    <div className="fixed bottom-5 right-5 z-[100002]">
      <div className="flex items-start gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg px-4 py-3 min-w-[280px] max-w-md">
        <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", meta.cls)} />
        <p className="text-sm text-slate-800 dark:text-slate-100 flex-1 leading-snug">{message}</p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
