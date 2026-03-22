import { useQuery } from '@tanstack/react-query';
import { aiApi } from '../api/ai';

export function useModelStatus() {
  return useQuery({
    queryKey: ['modelStatus'],
    queryFn: aiApi.getModelStatus,
    retry: 1,
    staleTime: 60_000,
  });
}

export function useHealthCheck() {
  return useQuery({
    queryKey: ['healthCheck'],
    queryFn: aiApi.healthCheck,
    refetchInterval: 30_000,
    retry: false,
    staleTime: 10_000,
  });
}
