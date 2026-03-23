import { create } from 'zustand';
import type { Conversation } from '../types/conversation';
import type { Message } from '../types/message';
import type { ReplySuggestion } from '../types/suggestion';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messagesCache: Record<string, Message[]>;
  suggestionsCache: Record<string, ReplySuggestion[]>;
  streamingSuggestionsCache: Record<string, ReplySuggestion[] | null>;
  generatingSet: Set<string>;
  draftMessage: string;
  autoReplyMessage: string;

  messages: Message[];
  suggestions: ReplySuggestion[];
  streamingSuggestions: ReplySuggestion[] | null;
  isGenerating: boolean;

  setConversations: (conversations: Conversation[]) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: Message[], conversationId?: string) => void;
  addMessage: (message: Message) => void;
  setSuggestions: (suggestions: ReplySuggestion[], conversationId?: string) => void;
  setStreamingSuggestions: (suggestions: ReplySuggestion[] | null, conversationId?: string) => void;
  updateStreamingSuggestion: (index: number, suggestion: ReplySuggestion, conversationId?: string) => void;
  setIsGenerating: (generating: boolean, conversationId?: string) => void;
  setDraftMessage: (msg: string) => void;
  setAutoReplyMessage: (msg: string) => void;
  removeConversation: (id: string) => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesCache: {},
  suggestionsCache: {},
  streamingSuggestionsCache: {},
  generatingSet: new Set(),
  draftMessage: '',
  autoReplyMessage: '',
  messages: [] as Message[],
  suggestions: [] as ReplySuggestion[],
  streamingSuggestions: null as ReplySuggestion[] | null,
  isGenerating: false,

  setConversations: (conversations) => set({ conversations }),

  setActiveConversation: (id) => {
    const state = get();
    set({
      activeConversationId: id,
      messages: id ? (state.messagesCache[id] ?? []) : [],
      suggestions: id ? (state.suggestionsCache[id] ?? []) : [],
      isGenerating: id ? state.generatingSet.has(id) : false,
      draftMessage: '',
      autoReplyMessage: '',
    });
  },

  setMessages: (messages, conversationId?) => {
    const id = conversationId ?? get().activeConversationId;
    if (!id) return;
    const isActive = id === get().activeConversationId;
    set((state) => ({
      ...(isActive ? { messages } : {}),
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

  setSuggestions: (suggestions, conversationId?) => {
    const id = conversationId ?? get().activeConversationId;
    if (!id) return;
    const isActive = id === get().activeConversationId;
    set((state) => ({
      ...(isActive ? { suggestions } : {}),
      suggestionsCache: { ...state.suggestionsCache, [id]: suggestions },
    }));
  },

  setStreamingSuggestions: (suggestions, conversationId?) => {
    const id = conversationId ?? get().activeConversationId;
    if (!id) return;
    const isActive = id === get().activeConversationId;
    set((state) => ({
      ...(isActive ? { streamingSuggestions: suggestions } : {}),
      streamingSuggestionsCache: { ...state.streamingSuggestionsCache, [id]: suggestions },
    }));
  },

  updateStreamingSuggestion: (index, suggestion, conversationId?) => {
    const id = conversationId ?? get().activeConversationId;
    if (!id) return;
    const isActive = id === get().activeConversationId;
    set((state) => {
      const current = state.streamingSuggestionsCache[id] ?? [];
      const updated = [...current];
      updated[index] = suggestion;
      return {
        ...(isActive ? { streamingSuggestions: updated } : {}),
        streamingSuggestionsCache: { ...state.streamingSuggestionsCache, [id]: updated },
      };
    });
  },

  setIsGenerating: (generating, conversationId?) => {
    const id = conversationId ?? get().activeConversationId;
    if (!id) return;
    const isActive = id === get().activeConversationId;
    set((state) => {
      const newSet = new Set(state.generatingSet);
      if (generating) newSet.add(id); else newSet.delete(id);
      return {
        ...(isActive ? { isGenerating: generating } : {}),
        generatingSet: newSet,
      };
    });
  },

  setDraftMessage: (draftMessage) => set({ draftMessage }),
  setAutoReplyMessage: (autoReplyMessage) => set({ autoReplyMessage }),

  removeConversation: (id) => {
    set((state) => {
      const { [id]: _m, ...restMessages } = state.messagesCache;
      const { [id]: _s, ...restSuggestions } = state.suggestionsCache;
      const newSet = new Set(state.generatingSet);
      newSet.delete(id);
      const isActive = id === state.activeConversationId;
      return {
        conversations: state.conversations.filter((c) => c.id !== id),
        messagesCache: restMessages,
        suggestionsCache: restSuggestions,
        generatingSet: newSet,
        ...(isActive ? { activeConversationId: null, messages: [], suggestions: [], isGenerating: false } : {}),
      };
    });
  },
}));
