import { clsx } from 'clsx';
import { ThumbsUp, ThumbsDown, Pencil, MessageSquareReply } from 'lucide-react';
import CopyButton from '../common/CopyButton';
import type { ReplySuggestion, FeedbackType } from '../../types/suggestion';

interface SuggestionCardProps {
  suggestion: ReplySuggestion;
  onSelect: (id: string) => void;
  onFeedback: (id: string, feedback: FeedbackType) => void;
  onUseReply?: (id: string, content: string) => void;
}

function scoreColor(score: number): string {
  if (score >= 0.8) return 'bg-green-500';
  if (score >= 0.5) return 'bg-amber-500';
  return 'bg-red-500';
}

export default function SuggestionCard({ suggestion, onSelect, onFeedback, onUseReply }: SuggestionCardProps) {
  return (
    <div
      onClick={() => onSelect(suggestion.id)}
      className={clsx(
        'rounded-lg bg-slate-700/50 p-3 cursor-pointer transition-all hover:-translate-y-px hover:shadow-lg border-l-2',
        suggestion.selected ? 'border-l-indigo-500' : 'border-l-transparent',
      )}
    >
      <p className="text-sm text-slate-50 leading-relaxed mb-3">
        {suggestion.edited_content ?? suggestion.content}
      </p>

      {/* Score bars */}
      <div className="space-y-1.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 w-16 shrink-0">Tone</span>
          <div className="flex-1 h-1.5 bg-slate-600 rounded-full overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all', scoreColor(suggestion.tone_match_score))}
              style={{ width: `${suggestion.tone_match_score * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-400 w-8 text-right">
            {Math.round(suggestion.tone_match_score * 100)}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 w-16 shrink-0">Goal</span>
          <div className="flex-1 h-1.5 bg-slate-600 rounded-full overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all', scoreColor(suggestion.goal_alignment_score))}
              style={{ width: `${suggestion.goal_alignment_score * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-400 w-8 text-right">
            {Math.round(suggestion.goal_alignment_score * 100)}%
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        {onUseReply && (
          <button
            onClick={() => onUseReply(suggestion.id, suggestion.edited_content ?? suggestion.content)}
            className="px-2 py-1 text-xs font-medium bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 rounded transition-colors"
            title="Use this reply"
          >
            <MessageSquareReply size={14} />
          </button>
        )}
        <CopyButton text={suggestion.edited_content ?? suggestion.content} />
        <button className="p-1.5 text-slate-400 hover:text-slate-50 transition-colors" title="Edit">
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onFeedback(suggestion.id, suggestion.feedback === 'good' ? null : 'good')}
          className={clsx(
            'p-1.5 transition-colors',
            suggestion.feedback === 'good' ? 'text-green-400' : 'text-slate-400 hover:text-green-400',
          )}
          title="Good suggestion"
        >
          <ThumbsUp size={14} />
        </button>
        <button
          onClick={() => onFeedback(suggestion.id, suggestion.feedback === 'bad' ? null : 'bad')}
          className={clsx(
            'p-1.5 transition-colors',
            suggestion.feedback === 'bad' ? 'text-red-400' : 'text-slate-400 hover:text-red-400',
          )}
          title="Bad suggestion"
        >
          <ThumbsDown size={14} />
        </button>
      </div>
    </div>
  );
}
