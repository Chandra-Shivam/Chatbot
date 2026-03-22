import { useState, useEffect } from 'react';
import { DialogTitle } from '@headlessui/react';
import { X } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useCreateToneProfile, useUpdateToneProfile } from '../../hooks/useToneProfiles';
import type { ToneProfile, ToneProfileCreate } from '../../types/tone';

interface ToneProfileEditorProps {
  open: boolean;
  onClose: () => void;
  profile?: ToneProfile | null;
}

export default function ToneProfileEditor({ open, onClose, profile }: ToneProfileEditorProps) {
  const isEditing = !!profile;
  const createProfile = useCreateToneProfile();
  const updateProfile = useUpdateToneProfile();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [topP, setTopP] = useState(0.9);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [customInstructions, setCustomInstructions] = useState('');
  const [filterEntries, setFilterEntries] = useState<{ key: string; value: string }[]>([]);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setDescription(profile.description ?? '');
      setSystemPrompt(profile.system_prompt);
      setTemperature(profile.temperature);
      setTopP(profile.top_p);
      setMaxTokens(profile.max_tokens);
      setCustomInstructions(profile.custom_instructions ?? '');
      const entries = Object.entries(profile.content_filter).map(([key, value]) => ({
        key,
        value: String(value),
      }));
      setFilterEntries(entries.length > 0 ? entries : []);
    } else {
      setName('');
      setDescription('');
      setSystemPrompt('You are a helpful assistant.');
      setTemperature(0.7);
      setTopP(0.9);
      setMaxTokens(1024);
      setCustomInstructions('');
      setFilterEntries([]);
    }
  }, [profile, open]);

  const addFilterEntry = () => {
    setFilterEntries([...filterEntries, { key: '', value: '' }]);
  };

  const removeFilterEntry = (index: number) => {
    setFilterEntries(filterEntries.filter((_, i) => i !== index));
  };

  const updateFilterEntry = (index: number, field: 'key' | 'value', val: string) => {
    const updated = [...filterEntries];
    updated[index] = { ...updated[index], [field]: val };
    setFilterEntries(updated);
  };

  const handleSave = () => {
    if (!name.trim() || !systemPrompt.trim()) return;

    const contentFilter: Record<string, string> = {};
    filterEntries.forEach((entry) => {
      if (entry.key.trim()) {
        contentFilter[entry.key.trim()] = entry.value.trim();
      }
    });

    const data: ToneProfileCreate = {
      name: name.trim(),
      description: description.trim() || undefined,
      system_prompt: systemPrompt.trim(),
      temperature,
      top_p: topP,
      max_tokens: maxTokens,
      custom_instructions: customInstructions.trim() || undefined,
      content_filter: contentFilter,
    };

    if (isEditing && profile) {
      updateProfile.mutate(
        { id: profile.id, data },
        { onSuccess: () => onClose() },
      );
    } else {
      createProfile.mutate(data, { onSuccess: () => onClose() });
    }
  };

  const isPending = createProfile.isPending || updateProfile.isPending;
  const inputClass =
    'w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors';

  return (
    <Modal open={open} onClose={onClose}>
      <DialogTitle className="text-lg font-semibold text-slate-50 mb-4">
        {isEditing ? 'Edit Tone Profile' : 'Create Tone Profile'}
      </DialogTitle>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
        {/* Name */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">Name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Professional, Casual..."
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this tone profile..."
            rows={2}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* System Prompt */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">System Prompt *</label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            placeholder="System prompt for the AI model..."
            rows={4}
            className={`${inputClass} resize-none font-mono text-xs`}
          />
        </div>

        {/* Temperature */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">
            Temperature: <span className="text-slate-50">{temperature.toFixed(1)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-0.5">
            <span>0 (Precise)</span>
            <span>2 (Creative)</span>
          </div>
        </div>

        {/* Top-P */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">
            Top-P: <span className="text-slate-50">{topP.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-0.5">
            <span>0</span>
            <span>1</span>
          </div>
        </div>

        {/* Max Tokens */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">Max Tokens</label>
          <input
            type="number"
            min={1}
            max={8192}
            value={maxTokens}
            onChange={(e) => setMaxTokens(parseInt(e.target.value) || 1024)}
            className={inputClass}
          />
        </div>

        {/* Custom Instructions */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">Custom Instructions</label>
          <textarea
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder="Additional instructions for the model..."
            rows={3}
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Content Filter */}
        <div>
          <label className="block text-sm text-slate-400 mb-1">Content Filters</label>
          <div className="space-y-2">
            {filterEntries.map((entry, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={entry.key}
                  onChange={(e) => updateFilterEntry(i, 'key', e.target.value)}
                  placeholder="Key"
                  className={`flex-1 ${inputClass}`}
                />
                <input
                  value={entry.value}
                  onChange={(e) => updateFilterEntry(i, 'value', e.target.value)}
                  placeholder="Value"
                  className={`flex-1 ${inputClass}`}
                />
                <button
                  onClick={() => removeFilterEntry(i)}
                  className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            <button
              onClick={addFilterEntry}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              + Add filter entry
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-6">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          loading={isPending}
          disabled={!name.trim() || !systemPrompt.trim()}
        >
          {isEditing ? 'Save Changes' : 'Create Profile'}
        </Button>
      </div>
    </Modal>
  );
}
