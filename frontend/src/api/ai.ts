import apiClient from './client';

export interface ModelStatus {
  model_name: string;
  provider: string;
  is_available: boolean;
}

export const aiApi = {
  getModelStatus: () =>
    apiClient.get<ModelStatus>('/ai/model-status').then((r) => r.data),
  healthCheck: () =>
    apiClient.get('/health').then((r) => r.data),
};
