import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Send, Sparkles, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useDropzone } from 'react-dropzone';
import type { MessageCreate } from '../../types/message';

interface MessageInputProps {
  onSendMessage: (data: MessageCreate) => void;
  onGenerateReplies: () => void;
  onUploadScreenshot: (file: File) => void;
  isGenerating: boolean;
  disabled?: boolean;
  draftMessage?: string;
  onDraftConsumed?: () => void;
}

export default function MessageInput({
  onSendMessage,
  onGenerateReplies,
  onUploadScreenshot,
  isGenerating,
  disabled = false,
  draftMessage,
  onDraftConsumed,
}: MessageInputProps) {
  const [text, setText] = useState('');
  const [role, setRole] = useState<'incoming' | 'outgoing'>('incoming');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Populate input when a draft message is set (e.g. from "Use" button on suggestion)
  useEffect(() => {
    if (draftMessage) {
      setText(draftMessage);
      setRole('outgoing');
      onDraftConsumed?.();
      // Auto-resize textarea
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
        }
      });
    }
  }, [draftMessage]);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const isIncoming = role === 'incoming';
    onSendMessage({ content: trimmed, role, source: 'text' });
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    // Auto-generate suggestions when an incoming message is sent
    if (isIncoming) {
      setTimeout(() => onGenerateReplies(), 500);
    }
  }, [text, role, onSendMessage, onGenerateReplies]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: false,
    noClick: true,
    onDrop: (accepted) => {
      if (accepted[0]) onUploadScreenshot(accepted[0]);
    },
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'border-t border-slate-700 bg-slate-800 p-3 relative',
        isDragActive && 'ring-2 ring-indigo-500/50',
      )}
    >
      <input {...getInputProps()} />

      {isDragActive && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-800/90 border-2 border-dashed border-indigo-500 rounded-lg m-2">
          <div className="text-center text-indigo-400">
            <Camera size={32} className="mx-auto mb-2" />
            <p className="text-sm font-medium">Drop screenshot here</p>
          </div>
        </div>
      )}

      <div className="flex items-end gap-2">
        <button
          onClick={() => setRole(role === 'incoming' ? 'outgoing' : 'incoming')}
          disabled={disabled}
          className={clsx(
            'p-2 rounded-lg transition-colors text-xs font-bold min-w-[32px]',
            role === 'incoming'
              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
              : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
          )}
          title={role === 'incoming' ? 'Incoming message (from them) — click to switch' : 'Outgoing message (from you) — click to switch'}
        >
          {role === 'incoming' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
        </button>

        <button
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = (e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (file) onUploadScreenshot(file);
            };
            input.click();
          }}
          disabled={disabled}
          className="p-2 text-slate-400 hover:text-slate-50 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
          title="Upload screenshot"
        >
          <Camera size={20} />
        </button>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="p-2 text-slate-400 hover:text-slate-50 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50"
          title="Send message"
        >
          <Send size={20} />
        </button>

        <button
          onClick={() => {
            if (text.trim()) {
              onSendMessage({ content: text.trim(), role: 'incoming', source: 'text' });
              setText('');
              if (textareaRef.current) textareaRef.current.style.height = 'auto';
              setTimeout(() => onGenerateReplies(), 500);
            } else {
              onGenerateReplies();
            }
          }}
          disabled={disabled || isGenerating}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
            isGenerating
              ? 'bg-indigo-500/50 text-indigo-200 cursor-wait'
              : 'bg-indigo-500 hover:bg-indigo-400 text-white',
          )}
          title="Generate AI replies"
        >
          <Sparkles size={16} className={isGenerating ? 'animate-spin' : ''} />
          {isGenerating ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  );
}
