// ============================================
// VividPage AI - Chat Type Definitions
// ============================================

import type {
  ConversationState,
  ConversationStepId,
  StepOption,
  CollectedData,
} from '@/lib/ai/conversation-flow';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isLoading?: boolean;
  actions?: PageAction[];
  // Step-by-step conversation fields
  stepId?: ConversationStepId;
  options?: StepOption[];
  inputType?: 'text' | 'select' | 'multiselect' | 'confirm';
  progress?: number;
}

export type { ConversationState, ConversationStepId, StepOption, CollectedData };

export type ActionType =
  | 'add_section'
  | 'update_section'
  | 'remove_section'
  | 'update_style'
  | 'update_theme'
  | 'generate_image'
  | 'generate_video'
  | 'update_content';

export interface PageAction {
  type: ActionType;
  description: string;
  data: Record<string, unknown>;
  applied?: boolean;
}

export interface ChatState {
  messages: ChatMessage[];
  isProcessing: boolean;
  productInfo: ProductInfo | null;
}

export interface ProductInfo {
  name: string;
  category?: string;
  description?: string;
  features?: string[];
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'luxury' | 'playful';
  images?: string[];
}

export interface GeneratePageRequest {
  message: string;
  productInfo?: ProductInfo;
  currentSections?: unknown[];
  conversationHistory?: { role: string; content: string }[];
}

export interface GeneratePageResponse {
  message: string;
  actions: PageAction[];
  suggestedFollowUps?: string[];
}
