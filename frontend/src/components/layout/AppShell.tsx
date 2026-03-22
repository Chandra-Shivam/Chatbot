import { useState } from 'react';
import Sidebar from './Sidebar';
import { PanelRightClose, PanelRightOpen } from 'lucide-react';

export default function AppShell() {
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  return (
    <div className="flex h-screen bg-slate-900 text-slate-50">
      {/* Left Sidebar */}
      <Sidebar />

      {/* Center Chat Panel */}
      <main className="flex-1 flex flex-col border-x border-slate-700">
        <header className="h-14 flex items-center justify-between px-4 border-b border-slate-700 bg-slate-800">
          <h2 className="text-lg font-semibold">Chat</h2>
          <button
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            {rightPanelOpen ? <PanelRightClose size={20} /> : <PanelRightOpen size={20} />}
          </button>
        </header>
        <div className="flex-1 flex items-center justify-center text-slate-400">
          <div className="text-center">
            <p className="text-lg mb-2">Select a conversation or start a new one</p>
            <p className="text-sm">Your AI conversation assistant is ready</p>
          </div>
        </div>
      </main>

      {/* Right Suggestion Panel */}
      {rightPanelOpen && (
        <aside className="w-[360px] bg-slate-800 border-l border-slate-700 flex flex-col">
          <header className="h-14 flex items-center px-4 border-b border-slate-700">
            <h2 className="text-lg font-semibold">Suggestions</h2>
          </header>
          <div className="flex-1 flex items-center justify-center text-slate-400 p-4">
            <p className="text-center text-sm">AI suggestions will appear here when you add a message</p>
          </div>
        </aside>
      )}
    </div>
  );
}
