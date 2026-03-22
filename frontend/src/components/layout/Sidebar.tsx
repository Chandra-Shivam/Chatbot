import { Plus, Settings, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-[280px] bg-slate-800 flex flex-col">
      {/* Header */}
      <div className="h-14 flex items-center px-4 border-b border-slate-700">
        <MessageSquare size={20} className="text-indigo-500 mr-2" />
        <h1 className="text-lg font-semibold">ChatAssistance</h1>
      </div>

      {/* New Conversation Button */}
      <div className="p-3">
        <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg font-medium transition-colors">
          <Plus size={18} />
          New Conversation
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-3">
        <input
          type="text"
          placeholder="Search conversations..."
          className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-2">
        <p className="text-center text-slate-400 text-sm mt-8">No conversations yet</p>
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
    </aside>
  );
}
