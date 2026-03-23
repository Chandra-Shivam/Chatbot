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
  draftMessage: string;
  autoReplyMessage: string;

  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setSuggestions: (suggestions: ReplySuggestion[]) => void;
  setIsGenerating: (generating: boolean) => void;
  setDraftMessage: (msg: string) => void;
  setAutoReplyMessage: (msg: string) => void;
}

export const useConversationStore = create<ConversationState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  suggestions: [],
  isGenerating: false,
  draftMessage: '',
  autoReplyMessage: '',

  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (id) => set({ activeConversationId: id, messages: [], suggestions: [] }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setSuggestions: (suggestions) => set({ suggestions }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  setDraftMessage: (draftMessage) => set({ draftMessage }),
  setAutoReplyMessage: (autoReplyMessage) => set({ autoReplyMessage }),
}));
