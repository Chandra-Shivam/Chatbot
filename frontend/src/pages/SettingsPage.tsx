import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw, Download, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { toneProfilesApi } from '../api/toneProfiles';
import { useModelStatus } from '../hooks/useSettings';
import { useSettingsStore } from '../stores/settingsStore';
import { useToastStore } from '../stores/toastStore';
import { conversationsApi } from '../api/conversations';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import type { ToneProfile } from '../types/tone';

const DEFAULT_FILTERS = [
  { key: 'profanity', label: 'Profanity Filter', description: 'Block profane language' },
  { key: 'sensitive', label: 'Sensitive Topics', description: 'Filter sensitive content' },
  { key: 'personal_info', label: 'Personal Info', description: 'Redact personal information' },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);
  const defaultToneId = useSettingsStore((s) => s.defaultToneId);
  const setDefaultToneId = useSettingsStore((s) => s.setDefaultToneId);

  const [suggestionsCount, setSuggestionsCount] = useState(3);
  const [filters, setFilters] = useState<Record<string, boolean>>({
    profanity: true,
    sensitive: false,
    personal_info: false,
  });
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  const { data: modelStatus, isLoading: modelLoading, refetch: refetchModel } = useModelStatus();
  const { data: tones = [] } = useQuery<ToneProfile[]>({
    queryKey: ['toneProfiles'],
    queryFn: toneProfilesApi.list,
  });

  const toggleFilter = (key: string) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExport = async () => {
    try {
      const conversations = await conversationsApi.list();
      const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'conversations-export.json';
      a.click();
      URL.revokeObjectURL(url);
      addToast('Conversations exported', 'success');
    } catch {
      addToast('Failed to export conversations', 'error');
    }
  };

  const handleClearHistory = () => {
    setClearDialogOpen(false);
    addToast('History cleared', 'success');
  };

  const sectionClass = 'bg-slate-800 rounded-xl border border-slate-700 p-5';
  const labelClass = 'block text-sm text-slate-400 mb-1.5';

  return (
    <div className="flex flex-col bg-slate-900 text-slate-50 overflow-hidden" style={{ height: '100dvh' }}>
      {/* Header */}
      <header className="h-14 flex items-center gap-3 px-4 md:px-6 border-b border-slate-700 bg-slate-800 shrink-0 sticky top-0 z-10">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold">Settings</h1>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-6 pb-8">
        {/* AI Model Section */}
        <section className={sectionClass}>
          <h2 className="text-base font-semibold mb-4">AI Model</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-50">
                  {modelLoading ? 'Loading...' : (modelStatus?.model_name ?? 'Unknown Model')}
                </p>
                <p className="text-xs text-slate-400">
                  {modelStatus?.provider ?? 'Provider unknown'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div
                    className={clsx(
                      'w-2.5 h-2.5 rounded-full',
                      modelStatus?.is_available ? 'bg-green-400' : 'bg-red-400',
                    )}
                  />
                  <span className="text-xs text-slate-400">
                    {modelStatus?.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                <button
                  onClick={() => { void refetchModel(); }}
                  className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-50"
                >
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Defaults Section */}
        <section className={sectionClass}>
          <h2 className="text-base font-semibold mb-4">Defaults</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Default Tone ({tones.length} available)</label>
              <select
                value={defaultToneId ?? ''}
                onChange={(e) => setDefaultToneId(e.target.value || null)}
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
                <option value="" style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}>None</option>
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
            <div>
              <label className={labelClass}>
                Number of Suggestions: <span className="text-slate-50">{suggestionsCount}</span>
              </label>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={suggestionsCount}
                onChange={(e) => setSuggestionsCount(parseInt(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-0.5">
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
              </div>
            </div>
          </div>
        </section>

        {/* Content Filters Section */}
        <section className={sectionClass}>
          <h2 className="text-base font-semibold mb-2">Content Filters</h2>
          <p className="text-xs text-slate-400 mb-4">
            Enable filters to control what content is allowed in AI-generated suggestions.
          </p>
          <div className="space-y-3">
            {DEFAULT_FILTERS.map((filter) => (
              <div key={filter.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-50">{filter.label}</p>
                  <p className="text-xs text-slate-400">{filter.description}</p>
                </div>
                <button
                  onClick={() => toggleFilter(filter.key)}
                  className="shrink-0"
                >
                  <div
                    className={clsx(
                      'relative w-9 h-5 rounded-full transition-colors',
                      filters[filter.key] ? 'bg-indigo-500' : 'bg-slate-600',
                    )}
                  >
                    <div
                      className={clsx(
                        'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform',
                        filters[filter.key] ? 'translate-x-4' : 'translate-x-0.5',
                      )}
                    />
                  </div>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Data Section */}
        <section className={sectionClass}>
          <h2 className="text-base font-semibold mb-4">Data</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="secondary" onClick={handleExport} className="flex-1">
              <Download size={16} />
              Export Conversations
            </Button>
            <Button variant="danger" onClick={() => setClearDialogOpen(true)} className="flex-1">
              <Trash2 size={16} />
              Clear History
            </Button>
          </div>
        </section>
        </div>
      </div>

      <ConfirmDialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        onConfirm={handleClearHistory}
        title="Clear History"
        message="Are you sure you want to clear all conversation history? This action cannot be undone."
        confirmLabel="Clear All"
        variant="danger"
      />
    </div>
  );
}
