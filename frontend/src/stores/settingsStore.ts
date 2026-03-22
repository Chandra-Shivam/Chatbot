import { create } from 'zustand';
import type { ToneProfile } from '../types/tone';

interface SettingsState {
  toneProfiles: ToneProfile[];
  defaultToneId: string | null;
  
  setToneProfiles: (profiles: ToneProfile[]) => void;
  setDefaultToneId: (id: string | null) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  toneProfiles: [],
  defaultToneId: null,
  
  setToneProfiles: (toneProfiles) => set({ toneProfiles }),
  setDefaultToneId: (defaultToneId) => set({ defaultToneId }),
}));
