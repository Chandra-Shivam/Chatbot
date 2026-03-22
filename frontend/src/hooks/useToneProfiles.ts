import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toneProfilesApi } from '../api/toneProfiles';
import { useToastStore } from '../stores/toastStore';
import type { ToneProfileCreate } from '../types/tone';

export function useToneProfiles() {
  return useQuery({
    queryKey: ['toneProfiles'],
    queryFn: toneProfilesApi.list,
  });
}

export function useCreateToneProfile() {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  return useMutation({
    mutationFn: (data: ToneProfileCreate) => toneProfilesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['toneProfiles'] });
      addToast('Tone profile created', 'success');
    },
    onError: () => {
      addToast('Failed to create tone profile', 'error');
    },
  });
}

export function useUpdateToneProfile() {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ToneProfileCreate> }) =>
      toneProfilesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['toneProfiles'] });
      addToast('Tone profile updated', 'success');
    },
    onError: () => {
      addToast('Failed to update tone profile', 'error');
    },
  });
}

export function useDeleteToneProfile() {
  const queryClient = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);
  return useMutation({
    mutationFn: (id: string) => toneProfilesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['toneProfiles'] });
      addToast('Tone profile deleted', 'success');
    },
    onError: () => {
      addToast('Failed to delete tone profile', 'error');
    },
  });
}
