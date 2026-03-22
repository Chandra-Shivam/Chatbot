import { clsx } from 'clsx';
import { useHealthCheck } from '../../hooks/useSettings';

export default function ConnectionStatus() {
  const { isSuccess, isError, isFetching } = useHealthCheck();

  const isConnected = isSuccess && !isError;

  return (
    <div className="flex items-center gap-1.5" title={isConnected ? 'Backend connected' : 'Backend unreachable'}>
      <div
        className={clsx(
          'w-2 h-2 rounded-full transition-colors',
          isFetching && 'animate-pulse',
          isConnected ? 'bg-green-400' : 'bg-red-400',
        )}
      />
      <span className="text-xs text-slate-400 hidden md:inline">
        {isConnected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
}
