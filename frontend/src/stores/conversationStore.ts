import { create } from 'zustand';
import type { Conversation } from '../types/conversation';
import type { Message } from '../types/message';
import type { ReplySuggestion } from '../types/suggestion';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  suggestions: ReplySuggestion[];
  isGenerating: boolean;

  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setSuggestions: (suggestions: ReplySuggestion[]) => void;
  setIsGenerating: (generating: boolean) => void;
}

export const useConversationStore = create<ConversationState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  suggestions: [],
  isGenerating: false,

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (id) => set({ activeConversationId: id, messages: [], suggestions: [] }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setSuggestions: (suggestions) => set({ suggestions }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));
