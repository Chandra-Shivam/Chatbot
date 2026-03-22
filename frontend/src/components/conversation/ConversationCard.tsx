import { clsx } from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { toneProfilesApi } from '../../api/toneProfiles';
import { TONE_COLORS } from '../../utils/constants';
import { formatRelativeTime, truncateText } from '../../utils/formatters';
import type { Conversation } from '../../types/conversation';
import type { ToneProfile } from '../../types/tone';

interface ConversationCardProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export default function ConversationCard({ conversation, isActive, onClick }: ConversationCardProps) {
  const { data: tones = [] } = useQuery<ToneProfile[]>({
    queryKey: ['toneProfiles'],
    queryFn: toneProfilesApi.list,
  });

  const tone = tones.find((t) => t.id === conversation.tone_profile_id);
  const toneColors = tone ? TONE_COLORS[tone.name] : null;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full text-left px-3 py-2.5 rounded-lg transition-all border-l-2',
        isActive
          ? 'bg-slate-700/70 border-l-indigo-500'
          : 'bg-transparent border-l-transparent hover:bg-slate-700/40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className={clsx('text-sm font-medium truncate', isActive ? 'text-slate-50' : 'text-slate-200')}>
          {conversation.title}
        </h3>
        <span className="text-[10px] text-slate-500 shrink-0 mt-0.5">
          {formatRelativeTime(conversation.updated_at)}
        </span>
      </div>

      {conversation.last_message_preview && (
        <p className="text-xs text-slate-400 mt-0.5 truncate">
          {truncateText(conversation.last_message_preview, 50)}
        </p>
      )}

      {tone && toneColors && (
        <span
          className={clsx(
            'inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium',
            toneColors.bg,
            toneColors.text,
          )}
        >
          {tone.name}
        </span>
      )}
    </button>
  );
}
