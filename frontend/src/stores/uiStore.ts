import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  suggestionPanelOpen: boolean;
  newConversationModalOpen: boolean;
  
  toggleSidebar: () => void;
  toggleSuggestionPanel: () => void;
  setNewConversationModalOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  suggestionPanelOpen: true,
  newConversationModalOpen: false,
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleSuggestionPanel: () => set((state) => ({ suggestionPanelOpen: !state.suggestionPanelOpen })),
  setNewConversationModalOpen: (open) => set({ newConversationModalOpen: open }),
}));
