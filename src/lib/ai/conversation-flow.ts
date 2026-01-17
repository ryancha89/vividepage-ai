// ============================================
// VividPage AI - Step-by-Step Conversation Flow
// 대화형으로 상세페이지를 만들어가는 흐름 관리
// ============================================

// Note: OpenAI is only used in server-side enhanceUserInput function
// Do not import at top level to avoid client-side errors

// ============================================
// Types
// ============================================

export type ConversationStepId =
  | 'welcome'
  | 'product_type'
  | 'product_details'
  | 'unique_value'
  | 'target_audience'
  | 'mood_theme'
  | 'key_features'
  | 'sections_selection'
  | 'media_preference'
  | 'additional_info'
  | 'generate_confirm'
  | 'generating'
  | 'completed'
  | 'editing';

export interface ConversationStep {
  id: ConversationStepId;
  title: string;
  description: string;
  question: string;
  options?: StepOption[];
  inputType: 'text' | 'select' | 'multiselect' | 'confirm';
  validation?: (input: string) => boolean;
  nextStep: ConversationStepId | ((input: string, state: ConversationState) => ConversationStepId);
  extractData: (input: string, state: ConversationState) => Partial<CollectedData>;
}

export interface StepOption {
  value: string;
  label: string;
  description?: string;
  icon?: string;
}

export interface CollectedData {
  productType: string;
  productName: string;
  productDescription: string;
  uniqueValue: string;
  targetAudience: string;
  mood: 'mystical' | 'luxury' | 'modern' | 'warm' | 'playful' | 'professional';
  features: string[];
  selectedSections: string[];
  includeImages: boolean;
  includeVideo: boolean;
  additionalNotes: string;
  priceInfo?: string;
}

export interface ConversationState {
  currentStep: ConversationStepId;
  collectedData: Partial<CollectedData>;
  stepHistory: ConversationStepId[];
  isComplete: boolean;
  canGoBack: boolean;
}

export interface ConversationResponse {
  message: string;
  currentStep: ConversationStepId;
  stepTitle: string;
  progress: number; // 0-100
  options?: StepOption[];
  inputType: 'text' | 'select' | 'multiselect' | 'confirm';
  canGoBack: boolean;
  collectedData: Partial<CollectedData>;
  isReadyToGenerate: boolean;
}

// ============================================
// Step Definitions
// ============================================

const CONVERSATION_STEPS: Record<ConversationStepId, ConversationStep> = {
  welcome: {
    id: 'welcome',
    title: '시작하기',
    description: '환영 메시지',
    question: `안녕하세요! 👋 AI 상세페이지 제작 도우미입니다.

멋진 상세페이지를 함께 만들어볼까요?

**어떤 종류의 제품/서비스인가요?**`,
    options: [
      { value: 'physical', label: '실물 제품', description: '화장품, 전자제품, 의류 등', icon: '📦' },
      { value: 'digital', label: '디지털 제품', description: '앱, 소프트웨어, 이북 등', icon: '💻' },
      { value: 'service', label: '서비스', description: '컨설팅, 운세, 교육 등', icon: '🎯' },
      { value: 'subscription', label: '구독 서비스', description: '멤버십, 정기 배송 등', icon: '🔄' },
    ],
    inputType: 'select',
    nextStep: 'product_details',
    extractData: (input) => ({ productType: input }),
  },

  product_type: {
    id: 'product_type',
    title: '제품 유형',
    description: '제품/서비스 유형 선택',
    question: '어떤 종류의 제품/서비스인가요?',
    options: [
      { value: 'physical', label: '실물 제품', description: '화장품, 전자제품, 의류 등', icon: '📦' },
      { value: 'digital', label: '디지털 제품', description: '앱, 소프트웨어, 이북 등', icon: '💻' },
      { value: 'service', label: '서비스', description: '컨설팅, 운세, 교육 등', icon: '🎯' },
      { value: 'subscription', label: '구독 서비스', description: '멤버십, 정기 배송 등', icon: '🔄' },
    ],
    inputType: 'select',
    nextStep: 'product_details',
    extractData: (input) => ({ productType: input }),
  },

  product_details: {
    id: 'product_details',
    title: '제품 정보',
    description: '제품명과 설명',
    question: `좋아요! 이제 제품에 대해 알려주세요.

**제품/서비스 이름**과 **간단한 설명**을 적어주세요.

예시: "프리미엄 운세 서비스 - AI가 분석하는 맞춤형 사주 운세"`,
    inputType: 'text',
    nextStep: 'unique_value',
    extractData: (input) => {
      // Try to parse name and description
      const parts = input.split(/[-–—:]/).map(s => s.trim());
      if (parts.length >= 2) {
        return {
          productName: parts[0],
          productDescription: parts.slice(1).join(' - '),
        };
      }
      return {
        productName: input,
        productDescription: '',
      };
    },
  },

  unique_value: {
    id: 'unique_value',
    title: '핵심 가치',
    description: '차별화 포인트',
    question: `💎 **이 제품/서비스만의 특별한 점**은 무엇인가요?

경쟁사와 다른 점, 고객이 선택해야 하는 이유를 알려주세요.

예시: "업계 최초 AI 기반 분석으로 95% 정확도 달성"`,
    inputType: 'text',
    nextStep: 'target_audience',
    extractData: (input) => ({ uniqueValue: input }),
  },

  target_audience: {
    id: 'target_audience',
    title: '타겟 고객',
    description: '대상 고객층',
    question: `🎯 **주요 타겟 고객**은 누구인가요?

구체적일수록 더 효과적인 페이지를 만들 수 있어요.

예시: "인생의 중요한 결정을 앞둔 30-40대 직장인"`,
    inputType: 'text',
    nextStep: 'mood_theme',
    extractData: (input) => ({ targetAudience: input }),
  },

  mood_theme: {
    id: 'mood_theme',
    title: '분위기',
    description: '페이지 분위기 선택',
    question: `🎨 어떤 **분위기**의 페이지를 원하시나요?`,
    options: [
      { value: 'mystical', label: '신비로운', description: '우주적, 점성술, 영적인 느낌', icon: '✨' },
      { value: 'luxury', label: '럭셔리', description: '고급스럽고 프리미엄한 느낌', icon: '👑' },
      { value: 'modern', label: '모던', description: '깔끔하고 현대적인 느낌', icon: '🏢' },
      { value: 'warm', label: '따뜻한', description: '친근하고 포근한 느낌', icon: '☀️' },
      { value: 'playful', label: '활기찬', description: '밝고 에너지 넘치는 느낌', icon: '🎉' },
      { value: 'professional', label: '전문적인', description: '신뢰감 있고 비즈니스적인', icon: '💼' },
    ],
    inputType: 'select',
    nextStep: 'key_features',
    extractData: (input) => ({ mood: input as CollectedData['mood'] }),
  },

  key_features: {
    id: 'key_features',
    title: '주요 특징',
    description: '핵심 기능/특징',
    question: `📋 **핵심 특징/기능** 3-5가지를 알려주세요.

각 특징을 줄바꿈으로 구분해 주세요.

예시:
• AI 기반 정확한 분석
• 24시간 언제든 상담 가능
• 10년 경력 전문가 검수`,
    inputType: 'text',
    nextStep: 'sections_selection',
    extractData: (input) => {
      const features = input
        .split(/[\n,•\-]/)
        .map(f => f.trim())
        .filter(f => f.length > 0);
      return { features };
    },
  },

  sections_selection: {
    id: 'sections_selection',
    title: '섹션 선택',
    description: '포함할 섹션 선택',
    question: `📑 페이지에 **포함할 섹션**을 선택하세요.

(여러 개 선택 가능)`,
    options: [
      { value: 'hero', label: '히어로 배너', description: '메인 비주얼과 핵심 메시지', icon: '🖼️' },
      { value: 'features', label: '특징/기능', description: '주요 기능 소개', icon: '⭐' },
      { value: 'benefits', label: '혜택/이점', description: '고객이 얻는 가치', icon: '🎁' },
      { value: 'gallery', label: '이미지 갤러리', description: '제품 상세 이미지', icon: '📸' },
      { value: 'reviews', label: '고객 후기', description: '리뷰와 평점', icon: '💬' },
      { value: 'faq', label: 'FAQ', description: '자주 묻는 질문', icon: '❓' },
      { value: 'pricing', label: '가격/플랜', description: '요금제 안내', icon: '💰' },
      { value: 'cta', label: 'CTA', description: '구매/가입 유도', icon: '🚀' },
    ],
    inputType: 'multiselect',
    nextStep: 'media_preference',
    extractData: (input) => {
      const sections = input.split(',').map(s => s.trim()).filter(Boolean);
      return { selectedSections: sections.length > 0 ? sections : ['hero', 'features', 'benefits', 'cta'] };
    },
  },

  media_preference: {
    id: 'media_preference',
    title: '미디어 설정',
    description: 'AI 이미지/비디오 생성',
    question: `🎬 **AI가 이미지나 비디오를 생성**해드릴까요?

(Kling AI를 사용하여 고품질 미디어를 생성합니다)`,
    options: [
      { value: 'both', label: '이미지 + 비디오', description: '히어로 영상과 이미지 모두 생성', icon: '🎬' },
      { value: 'images', label: '이미지만', description: '상세 이미지만 생성', icon: '🖼️' },
      { value: 'none', label: '직접 업로드', description: '미디어는 직접 추가할게요', icon: '📤' },
    ],
    inputType: 'select',
    nextStep: 'additional_info',
    extractData: (input) => ({
      includeImages: input !== 'none',
      includeVideo: input === 'both',
    }),
  },

  additional_info: {
    id: 'additional_info',
    title: '추가 정보',
    description: '가격, 기타 정보',
    question: `📝 마지막으로, **추가로 알려주실 내용**이 있나요?

가격 정보, 특별 프로모션, 강조하고 싶은 내용 등
(없으면 "없음"이라고 입력해주세요)`,
    inputType: 'text',
    nextStep: 'generate_confirm',
    extractData: (input) => {
      if (input.toLowerCase() === '없음' || input.toLowerCase() === 'none') {
        return { additionalNotes: '' };
      }
      // Try to extract price info
      const priceMatch = input.match(/(\d[\d,]*원|\$\d+|₩[\d,]+)/);
      return {
        additionalNotes: input,
        priceInfo: priceMatch ? priceMatch[0] : undefined,
      };
    },
  },

  generate_confirm: {
    id: 'generate_confirm',
    title: '확인',
    description: '생성 전 확인',
    question: '', // Will be dynamically generated
    options: [
      { value: 'generate', label: '페이지 생성하기', description: '입력한 정보로 페이지를 만들어요', icon: '✨' },
      { value: 'edit', label: '수정하기', description: '정보를 다시 입력할게요', icon: '✏️' },
    ],
    inputType: 'select',
    nextStep: (input) => input === 'generate' ? 'generating' : 'product_details',
    extractData: () => ({}),
  },

  generating: {
    id: 'generating',
    title: '생성 중',
    description: '페이지 생성 중',
    question: '🎨 **상세페이지를 생성하고 있습니다...**\n\n잠시만 기다려주세요.',
    inputType: 'text',
    nextStep: 'completed',
    extractData: () => ({}),
  },

  completed: {
    id: 'completed',
    title: '완료',
    description: '페이지 생성 완료',
    question: '✅ **상세페이지가 완성되었습니다!**\n\n오른쪽 에디터에서 페이지를 확인하고 수정할 수 있어요.',
    inputType: 'text',
    nextStep: 'editing',
    extractData: () => ({}),
  },

  editing: {
    id: 'editing',
    title: '편집 모드',
    description: '자유 편집',
    question: '페이지를 자유롭게 수정하세요. 무엇을 도와드릴까요?',
    inputType: 'text',
    nextStep: 'editing',
    extractData: () => ({}),
  },
};

// ============================================
// Step Order for Progress Calculation
// ============================================

const STEP_ORDER: ConversationStepId[] = [
  'welcome',
  'product_details',
  'unique_value',
  'target_audience',
  'mood_theme',
  'key_features',
  'sections_selection',
  'media_preference',
  'additional_info',
  'generate_confirm',
];

function calculateProgress(currentStep: ConversationStepId): number {
  const index = STEP_ORDER.indexOf(currentStep);
  if (index === -1) {
    if (currentStep === 'generating' || currentStep === 'completed' || currentStep === 'editing') {
      return 100;
    }
    return 0;
  }
  return Math.round((index / (STEP_ORDER.length - 1)) * 100);
}

// ============================================
// Conversation Manager
// ============================================

export function initializeConversation(): ConversationState {
  return {
    currentStep: 'welcome',
    collectedData: {},
    stepHistory: [],
    isComplete: false,
    canGoBack: false,
  };
}

export function getStepInfo(stepId: ConversationStepId): ConversationStep {
  return CONVERSATION_STEPS[stepId];
}

export async function processStepInput(
  state: ConversationState,
  userInput: string
): Promise<{ newState: ConversationState; response: ConversationResponse }> {
  const currentStep = CONVERSATION_STEPS[state.currentStep];

  // Extract data from input
  const extractedData = currentStep.extractData(userInput, state);

  // Determine next step
  let nextStepId: ConversationStepId;
  if (typeof currentStep.nextStep === 'function') {
    nextStepId = currentStep.nextStep(userInput, state);
  } else {
    nextStepId = currentStep.nextStep;
  }

  // Update state
  const newState: ConversationState = {
    currentStep: nextStepId,
    collectedData: { ...state.collectedData, ...extractedData },
    stepHistory: [...state.stepHistory, state.currentStep],
    isComplete: nextStepId === 'completed' || nextStepId === 'editing',
    canGoBack: state.stepHistory.length > 0,
  };

  const nextStep = CONVERSATION_STEPS[nextStepId];

  // Generate dynamic question for confirmation step
  let question = nextStep.question;
  if (nextStepId === 'generate_confirm') {
    question = generateConfirmationMessage(newState.collectedData);
  }

  const response: ConversationResponse = {
    message: question,
    currentStep: nextStepId,
    stepTitle: nextStep.title,
    progress: calculateProgress(nextStepId),
    options: nextStep.options,
    inputType: nextStep.inputType,
    canGoBack: newState.canGoBack,
    collectedData: newState.collectedData,
    isReadyToGenerate: nextStepId === 'generating',
  };

  return { newState, response };
}

export function goBackStep(state: ConversationState): ConversationState {
  if (state.stepHistory.length === 0) {
    return state;
  }

  const previousStep = state.stepHistory[state.stepHistory.length - 1];
  const newHistory = state.stepHistory.slice(0, -1);

  return {
    ...state,
    currentStep: previousStep,
    stepHistory: newHistory,
    canGoBack: newHistory.length > 0,
  };
}

// ============================================
// Generate Confirmation Message
// ============================================

function generateConfirmationMessage(data: Partial<CollectedData>): string {
  const moodLabels: Record<string, string> = {
    mystical: '신비로운',
    luxury: '럭셔리',
    modern: '모던',
    warm: '따뜻한',
    playful: '활기찬',
    professional: '전문적인',
  };

  const sectionLabels: Record<string, string> = {
    hero: '히어로 배너',
    features: '특징/기능',
    benefits: '혜택/이점',
    gallery: '이미지 갤러리',
    reviews: '고객 후기',
    faq: 'FAQ',
    pricing: '가격/플랜',
    cta: 'CTA',
  };

  return `📋 **입력하신 정보를 확인해주세요**

**제품명**: ${data.productName || '(미입력)'}
**설명**: ${data.productDescription || '(미입력)'}
**핵심 가치**: ${data.uniqueValue || '(미입력)'}
**타겟 고객**: ${data.targetAudience || '(미입력)'}
**분위기**: ${moodLabels[data.mood || ''] || '(미선택)'}

**주요 특징**:
${data.features?.map(f => `• ${f}`).join('\n') || '(미입력)'}

**포함 섹션**: ${data.selectedSections?.map(s => sectionLabels[s] || s).join(', ') || '기본 섹션'}

**미디어 생성**: ${data.includeVideo ? '이미지 + 비디오' : data.includeImages ? '이미지만' : '직접 업로드'}

${data.additionalNotes ? `**추가 정보**: ${data.additionalNotes}` : ''}

---
이대로 페이지를 생성할까요?`;
}

// ============================================
// AI Enhanced Input Processing
// ============================================

// Server-side only function - call via API endpoint
export async function enhanceUserInput(
  stepId: ConversationStepId,
  userInput: string,
  _context: Partial<CollectedData>
): Promise<string> {
  // Skip AI enhancement on client side
  // This function should be called via API endpoint for AI features
  const stepsToEnhance: ConversationStepId[] = ['product_details', 'unique_value', 'key_features'];

  if (!stepsToEnhance.includes(stepId)) {
    return userInput;
  }

  // For now, return input as-is
  // AI enhancement is handled in the generate API
  return userInput;
}

// ============================================
// Generate Initial Greeting
// ============================================

export function getInitialGreeting(): ConversationResponse {
  const step = CONVERSATION_STEPS.welcome;

  return {
    message: step.question,
    currentStep: 'welcome',
    stepTitle: step.title,
    progress: 0,
    options: step.options,
    inputType: step.inputType,
    canGoBack: false,
    collectedData: {},
    isReadyToGenerate: false,
  };
}

// ============================================
// Check if conversation is in guided mode
// ============================================

export function isInGuidedMode(state: ConversationState): boolean {
  const guidedSteps: ConversationStepId[] = [
    'welcome',
    'product_type',
    'product_details',
    'unique_value',
    'target_audience',
    'mood_theme',
    'key_features',
    'sections_selection',
    'media_preference',
    'additional_info',
    'generate_confirm',
    'generating',
  ];

  return guidedSteps.includes(state.currentStep);
}

