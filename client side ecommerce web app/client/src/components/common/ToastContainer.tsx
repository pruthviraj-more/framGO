import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let icon = <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />;
        let borderColor = 'border-onyx-border';
        let bg = 'bg-onyx text-white';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-5 h-5 text-lime-primary flex-shrink-0" />;
          borderColor = 'border-lime-primary/40';
        } else if (toast.type === 'error') {
          icon = <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />;
          borderColor = 'border-red-500/40';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-lg shadow-xl border ${borderColor} ${bg} transition-all duration-300 animate-slideIn`}
          >
            {icon}
            <div className="flex-1 min-w-0">
              <h5 className="font-sans font-bold text-xs uppercase tracking-wider leading-snug">
                {toast.title}
              </h5>
              <p className="font-sans text-xs text-surface-border mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-surface-border hover:text-white p-0.5 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

