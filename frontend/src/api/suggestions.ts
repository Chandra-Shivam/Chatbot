import apiClient from './client';
import type { ReplySuggestion, FeedbackType } from '../types/suggestion';

export const suggestionsApi = {
  list: (conversationId: string) =>
    apiClient.get<ReplySuggestion[]>(`/conversations/${conversationId}/suggestions`).then(r => r.data),
  select: (id: string) =>
    apiClient.post(`/suggestions/${id}/select`).then(r => r.data),
  feedback: (id: string, feedback: FeedbackType) =>
    apiClient.post(`/suggestions/${id}/feedback`, { feedback }).then(r => r.data),
};
