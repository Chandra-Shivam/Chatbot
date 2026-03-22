import { clsx } from 'clsx';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../../stores/toastStore';
import type { ToastVariant } from '../../stores/toastStore';

const icons: Record<ToastVariant, typeof CheckCircle> = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
};

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-green-500/50 text-green-400',
  error: 'border-red-500/50 text-red-400',
  info: 'border-indigo-500/50 text-indigo-400',
};

export default function Toast() {
  const toasts = useToastStore((s) => s.toasts);
  const removeToast = useToastStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = icons[toast.variant];
        return (
          <div
            key={toast.id}
            className={clsx(
              'flex items-center gap-3 rounded-lg border bg-slate-800 px-4 py-3 shadow-lg animate-in slide-in-from-right',
              variantStyles[toast.variant],
            )}
          >
            <Icon size={18} />
            <span className="text-sm text-slate-50">{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 text-slate-400 hover:text-slate-50 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
