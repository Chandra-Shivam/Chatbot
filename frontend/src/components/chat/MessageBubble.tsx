import { clsx } from 'clsx';
import { Camera } from 'lucide-react';
import type { Message } from '../../types/message';
import { formatRelativeTime } from '../../utils/formatters';

interface MessageBubbleProps {
  message: Message;
}

function sentimentColor(sentiment: string | undefined): string {
  if (!sentiment) return 'bg-slate-400';
  const s = sentiment.toLowerCase();
  if (s === 'positive') return 'bg-green-500';
  if (s === 'negative') return 'bg-red-500';
  return 'bg-slate-400';
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isOutgoing = message.role === 'outgoing';

  return (
    <div className={clsx('flex', isOutgoing ? 'justify-end' : 'justify-start')}>
      <div className={clsx('max-w-[75%] flex flex-col', isOutgoing ? 'items-end' : 'items-start')}>
        <div
          className={clsx(
            'px-4 py-2.5 text-sm leading-relaxed',
            isOutgoing
              ? 'bg-indigo-500/80 text-white rounded-2xl rounded-br-sm'
              : 'bg-slate-700 text-slate-50 rounded-2xl rounded-bl-sm',
          )}
        >
          {message.source === 'screenshot' && (
            <div className="flex items-center gap-1 text-xs text-slate-300 mb-1">
              <Camera size={12} />
              <span>From screenshot</span>
            </div>
          )}
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex items-center gap-1.5 mt-1 px-1">
          {!isOutgoing && message.ai_analysis && (
            <span
              className={clsx('w-2 h-2 rounded-full', sentimentColor(message.ai_analysis.sentiment))}
              title={`Sentiment: ${message.ai_analysis.sentiment}`}
            />
          )}
          <span className="text-[10px] text-slate-500">
            {formatRelativeTime(message.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}
