import { create } from 'zustand';
import type { Conversation } from '../types/conversation';
import type { Message } from '../types/message';
import type { ReplySuggestion } from '../types/suggestion';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  // Per-conversation caches so switching is instant
  messagesCache: Record<string, Message[]>;
  suggestionsCache: Record<string, ReplySuggestion[]>;
  generatingSet: Set<string>; // track which conversations are generating
  draftMessage: string;
  autoReplyMessage: string;

  // Derived getters (computed from activeConversationId + caches)
  messages: Message[];
  suggestions: ReplySuggestion[];
  isGenerating: boolean;

  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setSuggestions: (suggestions: ReplySuggestion[]) => void;
  setIsGenerating: (generating: boolean) => void;
  setDraftMessage: (msg: string) => void;
  setAutoReplyMessage: (msg: string) => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesCache: {},
  suggestionsCache: {},
  generatingSet: new Set(),
  draftMessage: '',
  autoReplyMessage: '',

  // Derived values — always computed from active conversation
  get messages() { return []; }, // placeholder, overridden below
  get suggestions() { return []; },
  get isGenerating() { return false; },

  setConversations: (conversations) => set({ conversations }),

  setActiveConversation: (id) => {
    const state = get();
    set({
      activeConversationId: id,
      // Restore from cache instantly (empty array if never fetched)
      messages: id ? (state.messagesCache[id] ?? []) : [],
      suggestions: id ? (state.suggestionsCache[id] ?? []) : [],
      isGenerating: id ? state.generatingSet.has(id) : false,
      draftMessage: '',
      autoReplyMessage: '',
    });
  },

  setMessages: (messages) => {
    const id = get().activeConversationId;
    if (!id) return;
    set((state) => ({
      messages,
      messagesCache: { ...state.messagesCache, [id]: messages },
    }));
  },

  addMessage: (message) => {
    const id = get().activeConversationId;
    if (!id) return;
    set((state) => {
      const updated = [...state.messages, message];
      return {
        messages: updated,
        messagesCache: { ...state.messagesCache, [id]: updated },
      };
    });
  },

  setSuggestions: (suggestions) => {
    const id = get().activeConversationId;
    if (!id) return;
    set((state) => ({
      suggestions,
      suggestionsCache: { ...state.suggestionsCache, [id]: suggestions },
    }));
  },

  setIsGenerating: (generating) => {
    const id = get().activeConversationId;
    if (!id) return;
    set((state) => {
      const newSet = new Set(state.generatingSet);
      if (generating) newSet.add(id); else newSet.delete(id);
      return { isGenerating: generating, generatingSet: newSet };
    });
  },

  setDraftMessage: (draftMessage) => set({ draftMessage }),
  setAutoReplyMessage: (autoReplyMessage) => set({ autoReplyMessage }),
}));
