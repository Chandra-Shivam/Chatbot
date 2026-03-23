import { useEffect, useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { suggestionsApi } from '../api/suggestions';
import { conversationsApi, type SSEEvent } from '../api/conversations';
import { useConversationStore } from '../stores/conversationStore';
import type { FeedbackType } from '../types/suggestion';
import type { ReplySuggestion } from '../types/suggestion';

export function useSuggestions(conversationId: string | null) {
  const setSuggestions = useConversationStore((s) => s.setSuggestions);
  const query = useQuery({
    queryKey: ['suggestions', conversationId],
    queryFn: () => suggestionsApi.list(conversationId!),
    enabled: !!conversationId,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (query.data && conversationId) {
      setSuggestions(query.data, conversationId);
    }
  }, [query.data, conversationId]);

  return query;
}

export function useGenerateReplies(conversationId: string | null) {
  const queryClient = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);

  const generateStream = useCallback(async () => {
    if (!conversationId) return;

    // Cancel any previous stream
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const store = useConversationStore.getState();
    store.setIsGenerating(true, conversationId);
    store.setStreamingSuggestions([], conversationId);

    try {
      await conversationsApi.generateRepliesStream(
        conversationId,
        (event: SSEEvent) => {
          const currentStore = useConversationStore.getState();

          if (event.type === 'suggestion' && event.content != null && event.index != null) {
            // Build a partial suggestion for progressive display
            const partial: ReplySuggestion = {
              id: `streaming-${event.index}`,
              message_id: '',
              content: event.content,
              tone_match_score: 7,
              goal_alignment_score: 7,
              rank: event.index + 1,
              selected: false,
              edited_content: null,
              feedback: null,
              created_at: new Date().toISOString(),
            };
            currentStore.updateStreamingSuggestion(event.index, partial, conversationId);
          }

          if (event.type === 'done' && event.suggestions) {
            // Final stored suggestions replace streaming ones
            currentStore.setSuggestions(event.suggestions as ReplySuggestion[], conversationId);
            currentStore.setStreamingSuggestions(null, conversationId);
            queryClient.setQueryData(['suggestions', conversationId], event.suggestions);
          }

          if (event.type === 'error') {
            console.error('SSE error:', event.message);
            currentStore.setStreamingSuggestions(null, conversationId);
          }
        },
        controller.signal,
      );
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Stream failed, falling back to non-streaming', err);
        // Fallback to non-streaming
        try {
          const data = await conversationsApi.generateReplies(conversationId);
          const fallbackStore = useConversationStore.getState();
          fallbackStore.setSuggestions(data, conversationId);
          queryClient.invalidateQueries({ queryKey: ['suggestions', conversationId] });
        } catch (fallbackErr) {
          console.error('Fallback also failed', fallbackErr);
        }
      }
    } finally {
      useConversationStore.getState().setIsGenerating(false, conversationId);
    }
  }, [conversationId, queryClient]);

  return {
    mutate: generateStream,
    mutateAsync: generateStream,
    isPending: useConversationStore((s) => s.isGenerating),
  };
}

export function useSelectSuggestion() {
  return {
    mutate: async (id: string) => { await suggestionsApi.select(id); },
    mutateAsync: (id: string) => suggestionsApi.select(id),
  };
}

export function useFeedback() {
  return {
    mutate: async ({ id, feedback }: { id: string; feedback: FeedbackType }) => {
      await suggestionsApi.feedback(id, feedback);
    },
    mutateAsync: ({ id, feedback }: { id: string; feedback: FeedbackType }) =>
      suggestionsApi.feedback(id, feedback),
  };
}
