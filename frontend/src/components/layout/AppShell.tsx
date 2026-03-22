import Sidebar from './Sidebar';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useConversationStore } from '../../stores/conversationStore';
import { useConversation } from '../../hooks/useConversation';
import ChatWindow from '../chat/ChatWindow';
import SuggestionPanel from '../suggestions/SuggestionPanel';
import Toast from '../common/Toast';

export default function AppShell() {
  const rightPanelOpen = useUIStore((s) => s.suggestionPanelOpen);
  const toggleRight = useUIStore((s) => s.toggleSuggestionPanel);
  const activeId = useConversationStore((s) => s.activeConversationId);
  const { data: conversation } = useConversation(activeId);

  return (
    <div className="flex h-screen bg-slate-900 text-slate-50">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Center Chat Panel */}
      <main className="flex-1 flex flex-col border-x border-slate-700 min-w-0">
        <header className="h-14 flex items-center justify-between px-4 border-b border-slate-700 bg-slate-800 shrink-0">
          <h2 className="text-lg font-semibold truncate">
            {conversation?.title ?? 'Chat'}
          </h2>
          <button
            onClick={toggleRight}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            {rightPanelOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
          </button>
        </header>
        <ChatWindow />
      </main>

      {/* Right Suggestion Panel */}
      {rightPanelOpen && (
        <aside className="w-[360px] bg-slate-800 border-l border-slate-700 flex flex-col shrink-0">
          <header className="h-14 flex items-center px-4 border-b border-slate-700 shrink-0">
            <h2 className="text-lg font-semibold">Suggestions</h2>
          </header>
          <SuggestionPanel />
        </aside>
      )}

      <Toast />
    </div>
  );
}
