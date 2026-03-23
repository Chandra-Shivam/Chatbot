import apiClient from './client';
import type { Conversation, ConversationCreate, ConversationUpdate } from '../types/conversation';
import type { ReplySuggestion } from '../types/suggestion';

export interface SSEEvent {
  type: 'token' | 'suggestion' | 'done' | 'error';
  content?: string;
  index?: number;
  suggestions?: ReplySuggestion[];
  message?: string;
}

export const conversationsApi = {
  list: () => apiClient.get<Conversation[]>('/conversations/').then(r => r.data),
  get: (id: string) => apiClient.get<Conversation>(`/conversations/${id}`).then(r => r.data),
  create: (data: ConversationCreate) => apiClient.post<Conversation>('/conversations/', data).then(r => r.data),
  update: (id: string, data: ConversationUpdate) => apiClient.put<Conversation>(`/conversations/${id}`, data).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/conversations/${id}`),
  deleteAll: () => apiClient.delete('/conversations/'),
  generateReplies: (id: string) => apiClient.post(`/conversations/${id}/generate`).then(r => r.data),

  generateRepliesStream: (
    id: string,
    onEvent: (event: SSEEvent) => void,
    signal?: AbortSignal,
  ): Promise<void> => {
    return new Promise((resolve, reject) => {
      fetch(`/api/conversations/${id}/generate-stream`, {
        method: 'POST',
        signal,
      })
        .then((response) => {
          if (!response.ok) {
            reject(new Error(`HTTP ${response.status}`));
            return;
          }
          const reader = response.body!.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          const pump = (): Promise<void> =>
            reader.read().then(({ done, value }) => {
              if (done) {
                resolve();
                return;
              }
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n');
              buffer = lines.pop() || '';

              for (const line of lines) {
                if (line.startsWith('data: ')) {
                  try {
                    const event = JSON.parse(line.slice(6)) as SSEEvent;
                    onEvent(event);
                    if (event.type === 'done' || event.type === 'error') {
                      resolve();
                      return;
                    }
                  } catch {
                    // skip malformed JSON
                  }
                }
              }
              return pump();
            });

          pump().catch(reject);
        })
        .catch(reject);
    });
  },
};
