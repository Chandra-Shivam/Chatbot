import { useState, useRef, useEffect } from 'react';
import { Pencil, Check, X } from 'lucide-react';

interface GoalInputProps {
  goal: string;
  onSave: (goal: string) => void;
}

export default function GoalInput({ goal, onSave }: GoalInputProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(goal);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    setValue(goal);
  }, [goal]);

  const handleSave = () => {
    onSave(value.trim());
    setEditing(false);
  };

  const handleCancel = () => {
    setValue(goal);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
          placeholder="Set a conversation goal..."
        />
        <button onClick={handleSave} className="p-1 text-green-400 hover:text-green-300 transition-colors">
          <Check size={14} />
        </button>
        <button onMouseDown={handleCancel} className="p-1 text-slate-400 hover:text-slate-50 transition-colors">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-50 transition-colors group w-full text-left"
    >
      <span className="flex-1 truncate">{goal || 'Set a conversation goal...'}</span>
      <Pencil size={12} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </button>
  );
}
