import apiClient from './client';
import type { Conversation, ConversationCreate, ConversationUpdate } from '../types/conversation';

export const conversationsApi = {
  list: () => apiClient.get<Conversation[]>('/conversations/').then(r => r.data),
  get: (id: string) => apiClient.get<Conversation>(`/conversations/${id}`).then(r => r.data),
  create: (data: ConversationCreate) => apiClient.post<Conversation>('/conversations/', data).then(r => r.data),
  update: (id: string, data: ConversationUpdate) => apiClient.put<Conversation>(`/conversations/${id}`, data).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/conversations/${id}`),
  generateReplies: (id: string) => apiClient.post(`/conversations/${id}/generate`).then(r => r.data),
};
