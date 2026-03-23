import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { suggestionsApi } from '../api/suggestions';
import { conversationsApi } from '../api/conversations';
import { useConversationStore } from '../stores/conversationStore';
import type { FeedbackType } from '../types/suggestion';

export function useSuggestions(conversationId: string | null) {
  const setSuggestions = useConversationStore((s) => s.setSuggestions);
  const query = useQuery({
    queryKey: ['suggestions', conversationId],
    queryFn: () => suggestionsApi.list(conversationId!),
    enabled: !!conversationId,
    staleTime: 30_000,
  });

  // Sync React Query data to Zustand on every data change (including cache hits)
  useEffect(() => {
    if (query.data && conversationId) {
      setSuggestions(query.data, conversationId);
    }
  }, [query.data, conversationId]);

  return query;
}

export function useGenerateReplies(conversationId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      // Use explicit conversation ID so it works even after switching away
      useConversationStore.getState().setIsGenerating(true, conversationId!);
      return conversationsApi.generateReplies(conversationId!);
    },
    onSuccess: (data) => {
      // Store returned suggestions directly in cache for the correct conversation
      useConversationStore.getState().setSuggestions(data, conversationId!);
      queryClient.invalidateQueries({ queryKey: ['suggestions', conversationId] });
    },
    onSettled: () => {
      useConversationStore.getState().setIsGenerating(false, conversationId!);
    },
  });
}

export function useSelectSuggestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => suggestionsApi.select(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
    },
  });
}

export function useFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, feedback }: { id: string; feedback: FeedbackType }) =>
      suggestionsApi.feedback(id, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
    },
  });
}
