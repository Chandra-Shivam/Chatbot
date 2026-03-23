import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { useConversationStore } from '../../stores/conversationStore';
import { useConversation, useUpdateConversation } from '../../hooks/useConversation';
import { useSuggestions, useGenerateReplies, useSelectSuggestion, useFeedback } from '../../hooks/useSuggestions';
import SuggestionCard from './SuggestionCard';
import AutoReplyToggle from './AutoReplyToggle';
import ToneSelector from '../tone/ToneSelector';
import GoalInput from '../tone/GoalInput';
import LoadingSpinner from '../common/LoadingSpinner';

export default function SuggestionPanel() {
  const activeId = useConversationStore((s) => s.activeConversationId);
  const suggestions = useConversationStore((s) => s.suggestions);
  const streamingSuggestions = useConversationStore((s) => s.streamingSuggestions);
  const isGenerating = useConversationStore((s) => s.isGenerating);
  const messages = useConversationStore((s) => s.messages);
  const setAutoReplyMessage = useConversationStore((s) => s.setAutoReplyMessage);
  const setDraftMessage = useConversationStore((s) => s.setDraftMessage);
  const prevSuggestionsRef = useRef<string[]>([]);
  const prevToneRef = useRef<string | null>(null);

  const { data: conversation } = useConversation(activeId);
  useSuggestions(activeId);
  const updateConversation = useUpdateConversation();
  const generateReplies = useGenerateReplies(activeId);
  const selectSuggestion = useSelectSuggestion();
  const feedback = useFeedback();

  const prevActiveIdRef = useRef<string | null>(null);

  // Auto-regenerate when tone changes within the SAME conversation
  useEffect(() => {
    const currentTone = conversation?.tone_profile_id ?? null;
    const sameConversation = activeId === prevActiveIdRef.current;
    if (sameConversation && prevToneRef.current && currentTone && prevToneRef.current !== currentTone && messages.length > 0 && !isGenerating) {
      generateReplies.mutate();
    }
    prevToneRef.current = currentTone;
    prevActiveIdRef.current = activeId;
  }, [conversation?.tone_profile_id, activeId]);

  // Auto-reply: when new suggestions arrive and auto_reply is enabled, send the top one
  useEffect(() => {
    if (!conversation?.auto_reply_enabled || isGenerating || suggestions.length === 0) return;
    const currentIds = suggestions.map((s) => s.id);
    const prevIds = prevSuggestionsRef.current;
    const isNew = currentIds.length > 0 && (prevIds.length === 0 || currentIds[0] !== prevIds[0]);
    prevSuggestionsRef.current = currentIds;
    if (isNew) {
      const best = suggestions[0];
      setAutoReplyMessage(best.content);
      selectSuggestion.mutate(best.id);
    }
  }, [suggestions, conversation?.auto_reply_enabled, isGenerating]);

  const handleSendReply = (id: string, content: string) => {
    setAutoReplyMessage(content);
    selectSuggestion.mutate(id);
  };

  if (!activeId) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400 p-4">
        <p className="text-center text-sm">Select a conversation to see suggestions</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 p-3 sm:p-4 gap-3 sm:gap-4">
      {/* Controls — scrollable on small screens */}
      <div className="space-y-3 shrink-0">
        <ToneSelector
          selectedToneId={conversation?.tone_profile_id ?? null}
          onSelect={(id) =>
            updateConversation.mutate({ id: activeId, data: { tone_profile_id: id } })
          }
        />
        <GoalInput
          goal={conversation?.goal ?? ''}
          onSave={(goal) =>
            updateConversation.mutate({ id: activeId, data: { goal } })
          }
        />
        <AutoReplyToggle
          enabled={conversation?.auto_reply_enabled ?? false}
          onToggle={(enabled) =>
            updateConversation.mutate({ id: activeId, data: { auto_reply_enabled: enabled } })
          }
        />
      </div>

      <div className="h-px bg-slate-700 shrink-0" />

      {/* Suggestions list */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2">
        {isGenerating && streamingSuggestions && streamingSuggestions.length > 0 ? (
          // Show streaming suggestions as they arrive
          <>
            {streamingSuggestions.map((s, i) => (
              <SuggestionCard
                key={`stream-${i}`}
                suggestion={s}
                onSend={handleSendReply}
                onEdit={(content) => setDraftMessage(content)}
                onFeedback={(id, fb) => feedback.mutate({ id, feedback: fb })}
                isStreaming
              />
            ))}
            {/* Skeleton for remaining suggestions */}
            {streamingSuggestions.length < 2 && (
              <div className="rounded-lg bg-slate-700/50 p-3 animate-pulse">
                <div className="h-4 bg-slate-600 rounded w-full mb-2" />
                <div className="h-4 bg-slate-600 rounded w-3/4 mb-3" />
                <div className="h-1.5 bg-slate-600 rounded w-full mb-1" />
              </div>
            )}
          </>
        ) : isGenerating ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-lg bg-slate-700/50 p-3 animate-pulse">
                <div className="h-4 bg-slate-600 rounded w-full mb-2" />
                <div className="h-4 bg-slate-600 rounded w-3/4 mb-3" />
                <div className="h-1.5 bg-slate-600 rounded w-full mb-1" />
                <div className="h-1.5 bg-slate-600 rounded w-full" />
              </div>
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Sparkles size={32} className="mb-3 text-slate-600" />
            <p className="text-sm text-center">Add a message to get suggestions</p>
          </div>
        ) : (
          suggestions.map((s) => (
            <SuggestionCard
              key={s.id}
              suggestion={s}
              onSend={handleSendReply}
              onEdit={(content) => setDraftMessage(content)}
              onFeedback={(id, fb) => feedback.mutate({ id, feedback: fb })}
            />
          ))
        )}
        {isGenerating && suggestions.length > 0 && !streamingSuggestions && (
          <div className="flex justify-center py-2">
            <LoadingSpinner size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
