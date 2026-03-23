import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { PanelRightClose, PanelRightOpen, MessageSquareText, MessagesSquare, Sparkles } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useConversationStore } from '../../stores/conversationStore';
import { useConversation } from '../../hooks/useConversation';
import Sidebar from './Sidebar';
import ChatWindow from '../chat/ChatWindow';
import SuggestionPanel from '../suggestions/SuggestionPanel';
import ConnectionStatus from '../common/ConnectionStatus';
import Toast from '../common/Toast';

type MobileTab = 'conversations' | 'chat' | 'suggestions';

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

export default function AppShell() {
  const rightPanelOpen = useUIStore((s) => s.suggestionPanelOpen);
  const toggleRight = useUIStore((s) => s.toggleSuggestionPanel);
  const activeId = useConversationStore((s) => s.activeConversationId);
  const { data: conversation } = useConversation(activeId);
  const isMobile = useIsMobile();
  const [mobileTab, setMobileTab] = useState<MobileTab>('conversations');

  // Auto-switch to chat when a conversation is selected on mobile
  useEffect(() => {
    if (isMobile && activeId) {
      setMobileTab('chat');
    }
  }, [activeId, isMobile]);

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen bg-slate-900 text-slate-50">
        {/* Mobile Header */}
        <header className="h-12 flex items-center justify-between px-4 border-b border-slate-700 bg-slate-800 shrink-0" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
          <h2 className="text-base font-semibold truncate">
            {mobileTab === 'conversations'
              ? 'Conversations'
              : mobileTab === 'suggestions'
                ? 'Suggestions'
                : (conversation?.title ?? 'Chat')}
          </h2>
          <ConnectionStatus />
        </header>

        {/* Mobile Content */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className={clsx(mobileTab === 'conversations' ? 'block h-full' : 'hidden')}>
            <div className="h-full overflow-y-auto">
              <Sidebar />
            </div>
          </div>
          <div className={clsx(mobileTab === 'chat' ? 'flex flex-col h-full' : 'hidden')}>
            <ChatWindow />
          </div>
          <div className={clsx(mobileTab === 'suggestions' ? 'flex flex-col h-full' : 'hidden')}>
            <SuggestionPanel />
          </div>
        </div>

        {/* Bottom Tab Bar */}
        <nav className="flex items-center justify-around border-t border-slate-700 bg-slate-800 shrink-0" style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
          <button
            onClick={() => setMobileTab('conversations')}
            className={clsx(
              'flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors',
              mobileTab === 'conversations' ? 'text-indigo-400' : 'text-slate-400',
            )}
          >
            <MessagesSquare size={20} />
            <span className="text-[10px]">Chats</span>
          </button>
          <button
            onClick={() => setMobileTab('chat')}
            className={clsx(
              'flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors',
              mobileTab === 'chat' ? 'text-indigo-400' : 'text-slate-400',
            )}
          >
            <MessageSquareText size={20} />
            <span className="text-[10px]">Chat</span>
          </button>
          <button
            onClick={() => setMobileTab('suggestions')}
            className={clsx(
              'flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors',
              mobileTab === 'suggestions' ? 'text-indigo-400' : 'text-slate-400',
            )}
          >
            <Sparkles size={20} />
            <span className="text-[10px]">Suggest</span>
          </button>
        </nav>

        <Toast />
      </div>
    );
  }

  // Desktop layout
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
          <div className="flex items-center gap-3">
            <ConnectionStatus />
            <button
              onClick={toggleRight}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              {rightPanelOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
            </button>
          </div>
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
