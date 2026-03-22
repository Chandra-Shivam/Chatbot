import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, Thermometer } from 'lucide-react';
import { clsx } from 'clsx';
import { useToneProfiles, useDeleteToneProfile } from '../hooks/useToneProfiles';
import { TONE_COLORS } from '../utils/constants';
import ToneProfileEditor from '../components/tone/ToneProfileEditor';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import type { ToneProfile } from '../types/tone';

export default function ToneProfilesPage() {
  const navigate = useNavigate();
  const { data: profiles = [], isLoading } = useToneProfiles();
  const deleteProfile = useDeleteToneProfile();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ToneProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ToneProfile | null>(null);

  const handleEdit = (profile: ToneProfile) => {
    setEditingProfile(profile);
    setEditorOpen(true);
  };

  const handleCreate = () => {
    setEditingProfile(null);
    setEditorOpen(true);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deleteProfile.mutate(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-4 md:px-6 border-b border-slate-700 bg-slate-800 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-semibold">Tone Profiles</h1>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Create New Profile</span>
          <span className="sm:hidden">New</span>
        </button>
      </header>

      <div className="max-w-4xl mx-auto p-4 md:p-8">
        {isLoading ? (
          <div className="flex justify-center mt-16">
            <LoadingSpinner size={32} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profiles.map((profile) => {
              const colors = TONE_COLORS[profile.name] ?? { bg: 'bg-slate-500/20', text: 'text-slate-400' };
              return (
                <div
                  key={profile.id}
                  className="bg-slate-800 rounded-xl border border-slate-700 p-5 hover:border-slate-600 transition-colors group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={clsx(
                          'px-2.5 py-0.5 rounded-full text-xs font-medium',
                          colors.bg,
                          colors.text,
                        )}
                      >
                        {profile.name}
                      </span>
                      {profile.is_default && (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/20 text-indigo-400">
                          Default
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(profile)}
                        className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-50"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(profile)}
                        className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-red-400"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                    {profile.description || 'No description'}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Thermometer size={12} />
                    <span>Temperature: {profile.temperature.toFixed(1)}</span>
                  </div>
                </div>
              );
            })}

            {/* Create New Card */}
            <button
              onClick={handleCreate}
              className="flex flex-col items-center justify-center min-h-[140px] bg-slate-800/50 rounded-xl border border-dashed border-slate-600 hover:border-indigo-500 hover:bg-slate-800 transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-slate-700 group-hover:bg-indigo-500/20 flex items-center justify-center transition-colors mb-2">
                <Plus size={20} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
              </div>
              <span className="text-sm text-slate-400 group-hover:text-slate-50 transition-colors">
                Create New Profile
              </span>
            </button>
          </div>
        )}
      </div>

      <ToneProfileEditor
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        profile={editingProfile}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Tone Profile"
        message={`Are you sure you want to delete "${deleteTarget?.name ?? ''}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        loading={deleteProfile.isPending}
      />
    </div>
  );
}
