import { useEffect, useRef, useState, useCallback } from 'react';
import { MessageSquare } from 'lucide-react';
import { useConversationStore } from '../../stores/conversationStore';
import { useMessages, useCreateMessage } from '../../hooks/useConversation';
import { useGenerateReplies } from '../../hooks/useSuggestions';
import { useScreenshotCapture } from '../../hooks/useScreenshotCapture';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import LoadingSpinner from '../common/LoadingSpinner';

export default function ChatWindow() {
  const activeId = useConversationStore((s) => s.activeConversationId);
  const messages = useConversationStore((s) => s.messages);
  const isGenerating = useConversationStore((s) => s.isGenerating);
  const draftMessage = useConversationStore((s) => s.draftMessage);
  const setDraftMessage = useConversationStore((s) => s.setDraftMessage);
  const autoReplyMessage = useConversationStore((s) => s.autoReplyMessage);
  const setAutoReplyMessage = useConversationStore((s) => s.setAutoReplyMessage);
  const { isLoading } = useMessages(activeId);
  const createMessage = useCreateMessage(activeId);
  const generateReplies = useGenerateReplies(activeId);
  const { capture, isCapturing } = useScreenshotCapture(activeId);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle auto-reply messages from SuggestionPanel
  useEffect(() => {
    if (autoReplyMessage && activeId) {
      createMessage.mutate({ content: autoReplyMessage, role: 'outgoing', source: 'text' });
      setAutoReplyMessage('');
    }
  }, [autoReplyMessage, activeId]);

  if (!activeId) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400">
        <div className="text-center">
          <MessageSquare size={48} className="mx-auto mb-4 text-slate-600" />
          <p className="text-lg mb-2">Select a conversation or start a new one</p>
          <p className="text-sm">Your AI conversation assistant is ready</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center h-full text-slate-400">
            <div className="text-center">
              <p className="text-sm">No messages yet. Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
        <div ref={bottomRef} />
      </div>
      <MessageInput
        onSendMessage={(data) => createMessage.mutate(data)}
        onGenerateReplies={() => generateReplies.mutate()}
        onScreenshotCapture={capture}
        isGenerating={isGenerating}
        isCapturing={isCapturing}
        draftMessage={draftMessage}
        onDraftConsumed={() => setDraftMessage('')}
      />
    </div>
  );
}
