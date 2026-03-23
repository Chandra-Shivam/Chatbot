import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { conversationsApi } from '../api/conversations';
import { messagesApi } from '../api/messages';
import { useConversationStore } from '../stores/conversationStore';
import type { ConversationCreate, ConversationUpdate } from '../types/conversation';
import type { MessageCreate } from '../types/message';

export function useConversations() {
  const setConversations = useConversationStore((s) => s.setConversations);
  return useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const data = await conversationsApi.list();
      setConversations(data);
      return data;
    },
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: ['conversation', id],
    queryFn: () => conversationsApi.get(id!),
    enabled: !!id,
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);
  return useMutation({
    mutationFn: (data: ConversationCreate) => conversationsApi.create(data),
    onSuccess: (conversation) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      setActiveConversation(conversation.id);
    },
  });
}

export function useUpdateConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ConversationUpdate }) =>
      conversationsApi.update(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['conversation', variables.id] });
    },
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  const removeConversation = useConversationStore((s) => s.removeConversation);
  return useMutation({
    mutationFn: (id: string) => conversationsApi.delete(id),
    onSuccess: (_data, id) => {
      removeConversation(id);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useDeleteAllConversations() {
  const queryClient = useQueryClient();
  const setConversations = useConversationStore((s) => s.setConversations);
  const setActiveConversation = useConversationStore((s) => s.setActiveConversation);
  return useMutation({
    mutationFn: () => conversationsApi.deleteAll(),
    onSuccess: () => {
      setConversations([]);
      setActiveConversation(null);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['suggestions'] });
    },
  });
}

export function useMessages(conversationId: string | null) {
  const setMessages = useConversationStore((s) => s.setMessages);
  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messagesApi.list(conversationId!),
    enabled: !!conversationId,
    staleTime: 30_000,
  });

  // Sync React Query data to Zustand on every data change (including cache hits)
  useEffect(() => {
    if (query.data && conversationId) {
      setMessages(query.data, conversationId);
    }
  }, [query.data, conversationId]);

  return query;
}

export function useCreateMessage(conversationId: string | null) {
  const queryClient = useQueryClient();
  const addMessage = useConversationStore((s) => s.addMessage);
  return useMutation({
    mutationFn: (data: MessageCreate) => messagesApi.create(conversationId!, data),
    onSuccess: (message) => {
      addMessage(message);
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useUploadScreenshot(conversationId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => messagesApi.uploadScreenshot(conversationId!, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
    },
  });
}
