import { clsx } from 'clsx';

interface AutoReplyToggleProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function AutoReplyToggle({ enabled, onToggle }: AutoReplyToggleProps) {
  return (
    <button
      onClick={() => onToggle(!enabled)}
      className="flex items-center gap-2 text-xs text-slate-400"
    >
      <span>Auto-reply</span>
      <div
        className={clsx(
          'relative w-9 h-5 rounded-full transition-colors',
          enabled ? 'bg-indigo-500' : 'bg-slate-600',
        )}
      >
        <div
          className={clsx(
            'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform',
            enabled ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </div>
      <span className={clsx(enabled ? 'text-indigo-400' : 'text-slate-500')}>
        {enabled ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}
