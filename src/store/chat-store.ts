// ============================================
// VividPage AI - Chat Zustand Store
// ============================================

import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { v4 as uuidv4 } from 'uuid';
import type { ChatMessage, ProductInfo, ConversationState, CollectedData } from '@/types/chat';
import { initializeConversation } from '@/lib/ai/conversation-flow';

interface ChatStoreState {
  messages: ChatMessage[];
  isProcessing: boolean;
  productInfo: ProductInfo | null;

  // Step-by-step conversation state
  conversationState: ConversationState;
  isGuidedMode: boolean;

  // Actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => string;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  setProcessing: (isProcessing: boolean) => void;
  setProductInfo: (info: ProductInfo | null) => void;
  updateProductInfo: (updates: Partial<ProductInfo>) => void;
  markActionApplied: (messageId: string, actionIndex: number) => void;
  clearMessages: () => void;

  // Conversation flow actions
  setConversationState: (state: ConversationState) => void;
  updateCollectedData: (data: Partial<CollectedData>) => void;
  setGuidedMode: (isGuided: boolean) => void;
  resetConversation: () => void;
}

export const useChatStore = create<ChatStoreState>()(
  devtools(
    persist(
      immer((set) => ({
        messages: [],
        isProcessing: false,
        productInfo: null,
        conversationState: initializeConversation(),
        isGuidedMode: true,

        addMessage: (message) => {
          const id = uuidv4();
          set((state) => {
            state.messages.push({
              ...message,
              id,
              timestamp: new Date(),
            });
          });
          return id;
        },

        updateMessage: (id, updates) => {
          set((state) => {
            const index = state.messages.findIndex((m) => m.id === id);
            if (index !== -1) {
              state.messages[index] = { ...state.messages[index], ...updates };
            }
          });
        },

        setProcessing: (isProcessing) => {
          set((state) => {
            state.isProcessing = isProcessing;
          });
        },

        setProductInfo: (info) => {
          set((state) => {
            state.productInfo = info;
          });
        },

        updateProductInfo: (updates) => {
          set((state) => {
            if (state.productInfo) {
              state.productInfo = { ...state.productInfo, ...updates };
            } else {
              state.productInfo = updates as ProductInfo;
            }
          });
        },

        markActionApplied: (messageId, actionIndex) => {
          set((state) => {
            const message = state.messages.find((m) => m.id === messageId);
            if (message?.actions && message.actions[actionIndex]) {
              message.actions[actionIndex].applied = true;
            }
          });
        },

        clearMessages: () => {
          set((state) => {
            state.messages = [];
            state.productInfo = null;
          });
        },

        // Conversation flow actions
        setConversationState: (convState) => {
          set((state) => {
            state.conversationState = convState;
          });
        },

        updateCollectedData: (data) => {
          set((state) => {
            state.conversationState.collectedData = {
              ...state.conversationState.collectedData,
              ...data,
            };
          });
        },

        setGuidedMode: (isGuided) => {
          set((state) => {
            state.isGuidedMode = isGuided;
          });
        },

        resetConversation: () => {
          set((state) => {
            state.messages = [];
            state.productInfo = null;
            state.conversationState = initializeConversation();
            state.isGuidedMode = true;
          });
        },
      })),
      {
        name: 'vividpage-chat-storage',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          messages: state.messages,
          productInfo: state.productInfo,
          conversationState: state.conversationState,
          isGuidedMode: state.isGuidedMode,
        }),
        onRehydrateStorage: () => (state) => {
          // Convert timestamp strings back to Date objects
          if (state?.messages) {
            state.messages = state.messages.map((msg) => ({
              ...msg,
              timestamp: new Date(msg.timestamp),
            }));
          }
        },
      }
    ),
    { name: 'VividPage Chat' }
  )
);
