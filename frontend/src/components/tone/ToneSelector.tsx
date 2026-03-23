import { clsx } from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { toneProfilesApi } from '../../api/toneProfiles';
import { TONE_COLORS } from '../../utils/constants';
import type { ToneProfile } from '../../types/tone';

interface ToneSelectorProps {
  selectedToneId: string | null;
  onSelect: (id: string) => void;
}

export default function ToneSelector({ selectedToneId, onSelect }: ToneSelectorProps) {
  const { data: tones = [] } = useQuery<ToneProfile[]>({
    queryKey: ['toneProfiles'],
    queryFn: toneProfilesApi.list,
  });

  return (
    <div>
      <p className="text-xs text-slate-400 mb-1.5">Tone</p>
      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1 pb-1" style={{ scrollbarWidth: 'thin' }}>
        {tones.map((tone) => {
          const isSelected = tone.id === selectedToneId;
          const colors = TONE_COLORS[tone.name] ?? { bg: 'bg-slate-500/20', text: 'text-slate-400' };
          return (
            <button
              key={tone.id}
              onClick={() => onSelect(tone.id)}
              className={clsx(
                'shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                isSelected ? `${colors.bg} ${colors.text} ring-1 ring-current` : 'bg-transparent text-slate-400 hover:text-slate-50 border border-slate-600 hover:border-slate-500',
              )}
            >
              {tone.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
