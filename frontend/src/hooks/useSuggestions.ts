import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { suggestionsApi } from '../api/suggestions';
import { conversationsApi } from '../api/conversations';
import { useConversationStore } from '../stores/conversationStore';
import type { FeedbackType } from '../types/suggestion';

export function useSuggestions(conversationId: string | null) {
  const setSuggestions = useConversationStore((s) => s.setSuggestions);
  return useQuery({
    queryKey: ['suggestions', conversationId],
    queryFn: async () => {
      const data = await suggestionsApi.list(conversationId!);
      setSuggestions(data);
      return data;
    },
    enabled: !!conversationId,
    staleTime: 30_000,
  });
}

export function useGenerateReplies(conversationId: string | null) {
  const queryClient = useQueryClient();
  const setIsGenerating = useConversationStore((s) => s.setIsGenerating);
  return useMutation({
    mutationFn: () => {
      setIsGenerating(true);
      return conversationsApi.generateReplies(conversationId!);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suggestions', conversationId] });
    },
    onSettled: () => {
      // Only clear generating state if we're still on the same conversation
      const currentId = useConversationStore.getState().activeConversationId;
      if (currentId === conversationId) {
        setIsGenerating(false);
      } else {
        // Remove from the generating set directly
        useConversationStore.setState((state) => {
          const newSet = new Set(state.generatingSet);
          if (conversationId) newSet.delete(conversationId);
          return { generatingSet: newSet };
        });
      }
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
