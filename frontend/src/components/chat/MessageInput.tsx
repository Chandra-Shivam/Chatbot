import { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, Send, Sparkles, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { MessageCreate } from '../../types/message';

interface MessageInputProps {
  onSendMessage: (data: MessageCreate) => void;
  onGenerateReplies: () => void;
  onScreenshotCapture: () => void;
  isGenerating: boolean;
  isCapturing?: boolean;
  disabled?: boolean;
  draftMessage?: string;
  onDraftConsumed?: () => void;
}

export default function MessageInput({
  onSendMessage,
  onGenerateReplies,
  onScreenshotCapture,
  isGenerating,
  isCapturing = false,
  disabled = false,
  draftMessage,
  onDraftConsumed,
}: MessageInputProps) {
  const [text, setText] = useState('');
  const [role, setRole] = useState<'incoming' | 'outgoing'>('incoming');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Populate input when a draft message is set
  useEffect(() => {
    if (draftMessage) {
      setText(draftMessage);
      setRole('outgoing');
      onDraftConsumed?.();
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

  return (
    <div className="border-t border-slate-700 bg-slate-800 p-2 sm:p-3 relative shrink-0">
      {/* Screenshot capture overlay animation */}
      {isCapturing && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-800/95 rounded-lg">
          <div className="text-center">
            <div className="relative mx-auto mb-3 w-12 h-12">
              <Camera size={28} className="absolute inset-0 m-auto text-indigo-400 animate-pulse" />
              <div className="absolute inset-0 border-2 border-indigo-500/50 rounded-full animate-ping" />
            </div>
            <p className="text-sm font-medium text-indigo-300">Reading screen...</p>
            <p className="text-xs text-slate-400 mt-1">Extracting text &amp; generating reply</p>
          </div>
        </div>
      )}

      {/* Top row: role toggle + textarea + send */}
      <div className="flex items-end gap-1.5 sm:gap-2">
        <button
          onClick={() => setRole(role === 'incoming' ? 'outgoing' : 'incoming')}
          disabled={disabled}
          className={clsx(
            'p-2 rounded-lg transition-colors text-xs font-bold shrink-0',
            role === 'incoming'
              ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
              : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30',
          )}
          title={role === 'incoming' ? 'Incoming message (from them)' : 'Outgoing message (from you)'}
        >
          {role === 'incoming' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
        </button>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={disabled}
          rows={1}
          className="flex-1 min-w-0 resize-none bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-50 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={disabled || !text.trim()}
          className="p-2 text-slate-400 hover:text-slate-50 hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 shrink-0"
          title="Send message"
        >
          <Send size={18} />
        </button>
      </div>

      {/* Bottom row: screenshot + generate */}
      <div className="flex items-center justify-between mt-1.5">
        <button
          onClick={onScreenshotCapture}
          disabled={disabled || isCapturing}
          className={clsx(
            'p-1.5 rounded-lg transition-colors',
            isCapturing
              ? 'text-indigo-400 bg-indigo-500/20'
              : 'text-slate-400 hover:text-slate-50 hover:bg-slate-700 disabled:opacity-50',
          )}
          title="Capture screen &amp; generate reply"
        >
          <Camera size={18} />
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
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all',
            isGenerating
              ? 'bg-indigo-500/50 text-indigo-200 cursor-wait'
              : 'bg-indigo-500 hover:bg-indigo-400 text-white',
          )}
          title="Generate AI replies"
        >
          <Sparkles size={14} className={isGenerating ? 'animate-spin' : ''} />
          {isGenerating ? 'Generating...' : 'Generate'}
        </button>
      </div>
    </div>
  );
}
