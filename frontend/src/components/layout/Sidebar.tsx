import { useState, useMemo } from 'react';
import { Plus, Settings, MessageSquare, Search, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useConversationStore } from '../../stores/conversationStore';
import { useUIStore } from '../../stores/uiStore';
import { useConversations, useDeleteConversation, useDeleteAllConversations } from '../../hooks/useConversation';
import ConversationCard from '../conversation/ConversationCard';
import NewConversationModal from '../conversation/NewConversationModal';
import DeleteConfirmModal from '../conversation/DeleteConfirmModal';
import LoadingSpinner from '../common/LoadingSpinner';

export default function Sidebar() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const activeId = useConversationStore((s) => s.activeConversationId);
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);
  const modalOpen = useUIStore((s) => s.newConversationModalOpen);
  const setModalOpen = useUIStore((s) => s.setNewConversationModalOpen);
  const { data: conversations = [], isLoading } = useConversations();
  const deleteConversation = useDeleteConversation();
  const deleteAllConversations = useDeleteAllConversations();

  const handleDeleteRequest = (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    setDeleteTarget({ id, title: conv?.title ?? 'this conversation' });
  };

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deleteConversation.mutate(deleteTarget.id, {
      onSettled: () => setDeleteTarget(null),
    });
  };

  const filtered = useMemo(
    () =>
      conversations.filter((c) =>
        c.title.toLowerCase().includes(search.toLowerCase()),
      ),
    [conversations, search],
  );

  return (
    <aside className="w-full md:w-[280px] bg-slate-800 flex flex-col min-h-0 h-full">
      {/* Header */}
      <div className="h-14 flex items-center px-4 border-b border-slate-700">
        <MessageSquare size={20} className="text-indigo-500 mr-2" />
        <h1 className="text-lg font-semibold">ChatAssistance</h1>
      </div>

      {/* New Conversation + Delete All */}
      <div className="p-3 flex gap-2">
        <button
          onClick={() => setModalOpen(true)}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} />
          New Chat
        </button>
        {conversations.length > 0 && (
          <button
            onClick={() => setDeleteAllOpen(true)}
            className="flex items-center justify-center px-3 py-2.5 bg-slate-700 hover:bg-red-500/80 text-slate-400 hover:text-white rounded-lg transition-colors"
            title="Delete all conversations"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* Search */}
      <div className="px-3 pb-3">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {isLoading ? (
          <div className="flex justify-center mt-8">
            <LoadingSpinner size={24} />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-slate-400 text-sm mt-8">
            {search ? 'No matching conversations' : 'No conversations yet'}
          </p>
        ) : (
          filtered.map((conv) => (
            <ConversationCard
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeId}
              onClick={() => setActiveConversation(conv.id)}
              onDelete={handleDeleteRequest}
            />
          ))
        )}
      </div>

      {/* Settings */}
      <div className="p-3 border-t border-slate-700">
        <button
          onClick={() => navigate('/settings')}
          className="w-full flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-slate-50 hover:bg-slate-700 rounded-lg transition-colors text-sm"
        >
          <Settings size={18} />
          Settings
        </button>
      </div>

      <NewConversationModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <DeleteConfirmModal
        open={!!deleteTarget}
        title={deleteTarget?.title ?? ''}
        loading={deleteConversation.isPending}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
      <DeleteConfirmModal
        open={deleteAllOpen}
        title={`all ${conversations.length} conversations`}
        loading={deleteAllConversations.isPending}
        onConfirm={() => {
          deleteAllConversations.mutate(undefined, {
            onSettled: () => setDeleteAllOpen(false),
          });
        }}
        onClose={() => setDeleteAllOpen(false)}
      />
    </aside>
  );
}
