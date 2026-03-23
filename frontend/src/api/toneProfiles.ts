import apiClient from './client';
import type { ToneProfile, ToneProfileCreate } from '../types/tone';

export const toneProfilesApi = {
  list: () => apiClient.get<ToneProfile[]>('/tone-profiles/').then(r => r.data),
  get: (id: string) => apiClient.get<ToneProfile>(`/tone-profiles/${id}`).then(r => r.data),
  create: (data: ToneProfileCreate) => apiClient.post<ToneProfile>('/tone-profiles/', data).then(r => r.data),
  update: (id: string, data: Partial<ToneProfileCreate>) => apiClient.put<ToneProfile>(`/tone-profiles/${id}`, data).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/tone-profiles/${id}`),
};
