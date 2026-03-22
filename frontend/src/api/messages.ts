import apiClient from './client';
import type { Message, MessageCreate } from '../types/message';

export const messagesApi = {
  list: (conversationId: string) =>
    apiClient.get<Message[]>(`/conversations/${conversationId}/messages`).then(r => r.data),
  create: (conversationId: string, data: MessageCreate) =>
    apiClient.post<Message>(`/conversations/${conversationId}/messages`, data).then(r => r.data),
  uploadScreenshot: (conversationId: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/conversations/${conversationId}/screenshot`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
};
