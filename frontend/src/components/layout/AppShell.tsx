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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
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
      <div className="flex flex-col bg-slate-900 text-slate-50 overflow-hidden" style={{ height: '100dvh' }}>
        {/* Mobile Header — accounts for notch/status bar */}
        <header
          className="flex items-center justify-between px-4 border-b border-slate-700 bg-slate-800 shrink-0"
          style={{ minHeight: '3rem', paddingTop: 'env(safe-area-inset-top)' }}
        >
          <h2 className="text-base font-semibold truncate">
            {mobileTab === 'conversations'
              ? 'Conversations'
              : mobileTab === 'suggestions'
                ? 'Suggestions'
                : (conversation?.title ?? 'Chat')}
          </h2>
          <ConnectionStatus />
        </header>

        {/* Mobile Content — each tab is a full-height flex container */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          <div className={clsx('absolute inset-0 flex flex-col', mobileTab === 'conversations' ? 'visible' : 'invisible pointer-events-none')}>
            <div className="flex-1 overflow-y-auto">
              <Sidebar />
            </div>
          </div>
          <div className={clsx('absolute inset-0 flex flex-col', mobileTab === 'chat' ? 'visible' : 'invisible pointer-events-none')}>
            <ChatWindow />
          </div>
          <div className={clsx('absolute inset-0 flex flex-col overflow-y-auto', mobileTab === 'suggestions' ? 'visible' : 'invisible pointer-events-none')}>
            <SuggestionPanel />
          </div>
        </div>

        {/* Bottom Tab Bar — accounts for home indicator */}
        <nav
          className="flex items-center justify-around border-t border-slate-700 bg-slate-800 shrink-0 pt-1"
          style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
        >
          {([
            { tab: 'conversations' as const, icon: MessagesSquare, label: 'Chats' },
            { tab: 'chat' as const, icon: MessageSquareText, label: 'Chat' },
            { tab: 'suggestions' as const, icon: Sparkles, label: 'Suggest' },
          ]).map(({ tab, icon: Icon, label }) => (
            <button
              key={tab}
              onClick={() => setMobileTab(tab)}
              className={clsx(
                'flex flex-col items-center gap-0.5 px-5 py-1 rounded-lg transition-colors min-w-[60px]',
                mobileTab === tab ? 'text-indigo-400' : 'text-slate-400',
              )}
            >
              <Icon size={20} />
              <span className="text-[10px]">{label}</span>
            </button>
          ))}
        </nav>

        <Toast />
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="flex bg-slate-900 text-slate-50 overflow-hidden" style={{ height: '100dvh' }}>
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
