import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DialogTitle } from '@headlessui/react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { toneProfilesApi } from '../../api/toneProfiles';
import { useCreateConversation } from '../../hooks/useConversation';
import type { ToneProfile } from '../../types/tone';

interface NewConversationModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NewConversationModal({ open, onClose }: NewConversationModalProps) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [toneProfileId, setToneProfileId] = useState('');
  const createConversation = useCreateConversation();

  const { data: tones = [], isLoading: tonesLoading } = useQuery<ToneProfile[]>({
    queryKey: ['toneProfiles'],
    queryFn: toneProfilesApi.list,
  });

  const handleCreate = () => {
    if (!title.trim()) return;
    createConversation.mutate(
      {
        title: title.trim(),
        goal: goal.trim() || undefined,
        tone_profile_id: toneProfileId || undefined,
      },
      {
        onSuccess: () => {
          setTitle('');
          setGoal('');
          setToneProfileId('');
          onClose();
        },
      },
    );
  };

  return (
    <Modal open={open} onClose={onClose}>
      <DialogTitle className="text-lg font-semibold text-slate-50 mb-4">
        New Conversation
      </DialogTitle>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Conversation title..."
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-base text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">Goal</label>
          <textarea
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="What do you want to achieve?"
            rows={3}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-1">
            Tone Profile {tonesLoading ? '(loading...)' : `(${tones.length} available)`}
          </label>
          <select
            value={toneProfileId}
            onChange={(e) => setToneProfileId(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #475569',
              borderRadius: '0.5rem',
              padding: '0.625rem 0.75rem',
              fontSize: '16px',
              WebkitAppearance: 'menulist',
              MozAppearance: 'auto' as never,
              appearance: 'auto' as never,
            }}
          >
            <option value="" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>
              Select a tone...
            </option>
            {tones.map((tone) => (
              <option
                key={tone.id}
                value={tone.id}
                style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}
              >
                {tone.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-6">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleCreate}
          loading={createConversation.isPending}
          disabled={!title.trim()}
        >
          Create
        </Button>
      </div>
    </Modal>
  );
}
