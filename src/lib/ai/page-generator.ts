// ============================================
// VividPage AI - Enhanced Page Generator Service
// AI 분석 결과를 활용한 풍부한 상세페이지 생성
// ============================================

import type { Section, SectionType, EditorComponent } from '@/types/editor';
import type { PageAction, ProductInfo, GeneratePageResponse } from '@/types/chat';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// Types for AI-analyzed Content
// ============================================

export interface AnalyzedContent {
  product: {
    name: string;
    category: string;
    tagline: string;
    description: string;
    uniqueValue: string;
    targetAudience: string;
    priceInfo?: string;
  };
  theme: {
    mood: 'mystical' | 'luxury' | 'modern' | 'warm' | 'playful' | 'professional';
    colorSuggestions: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
    };
    visualStyle: string;
  };
  sections: {
    hero: {
      headline: string;
      subheadline: string;
      ctaText: string;
      visualDescription: string;
    };
    features: {
      title: string;
      items: { title: string; description: string; iconSuggestion: string }[];
    };
    benefits: {
      title: string;
      items: { title: string; description: string }[];
    };
    socialProof: {
      reviews: { text: string; author: string; role?: string; rating?: number }[];
      stats?: { value: string; label: string }[];
    };
    faq: {
      items: { question: string; answer: string }[];
    };
    cta: {
      headline: string;
      description: string;
      buttonText: string;
      urgencyText?: string;
    };
  };
  mediaPrompts: {
    heroImage: string;
    heroVideo?: string;
    featureImages: string[];
    backgroundImage?: string;
  };
  suggestedSections: string[];
}

// ============================================
// Theme Configurations
// ============================================

interface ThemeConfig {
  name: string;
  colors: {
    background: string;
    surface: string;
    surfaceAlt: string;
    text: string;
    textMuted: string;
    accent: string;
    accentHover: string;
    border: string;
  };
  gradients: {
    hero: string;
    cta: string;
    card: string;
  };
}

const THEME_CONFIGS: Record<string, ThemeConfig> = {
  mystical: {
    name: '신비로운',
    colors: {
      background: '#0a0a1a',
      surface: '#12122a',
      surfaceAlt: '#1a1a3a',
      text: '#ffffff',
      textMuted: '#a0a0c0',
      accent: '#ffd700',
      accentHover: '#ffed4a',
      border: '#2a2a4a',
    },
    gradients: {
      hero: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3a 50%, #0a0a1a 100%)',
      cta: 'linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)',
      card: 'linear-gradient(180deg, #12122a 0%, #1a1a3a 100%)',
    },
  },
  luxury: {
    name: '럭셔리',
    colors: {
      background: '#0f0f0f',
      surface: '#1a1a1a',
      surfaceAlt: '#252525',
      text: '#ffffff',
      textMuted: '#a0a0a0',
      accent: '#c9a962',
      accentHover: '#ddc07a',
      border: '#333333',
    },
    gradients: {
      hero: 'linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%)',
      cta: 'linear-gradient(135deg, #c9a962 0%, #8b6914 100%)',
      card: 'linear-gradient(180deg, #1a1a1a 0%, #252525 100%)',
    },
  },
  modern: {
    name: '모던',
    colors: {
      background: '#ffffff',
      surface: '#f8fafc',
      surfaceAlt: '#f1f5f9',
      text: '#0f172a',
      textMuted: '#64748b',
      accent: '#3b82f6',
      accentHover: '#2563eb',
      border: '#e2e8f0',
    },
    gradients: {
      hero: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
      cta: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      card: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
    },
  },
  warm: {
    name: '따뜻한',
    colors: {
      background: '#fffbf5',
      surface: '#fff8f0',
      surfaceAlt: '#fff5eb',
      text: '#422006',
      textMuted: '#78350f',
      accent: '#ea580c',
      accentHover: '#c2410c',
      border: '#fed7aa',
    },
    gradients: {
      hero: 'linear-gradient(180deg, #fffbf5 0%, #fff5eb 100%)',
      cta: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
      card: 'linear-gradient(180deg, #fff8f0 0%, #fff5eb 100%)',
    },
  },
  playful: {
    name: '플레이풀',
    colors: {
      background: '#fef7ff',
      surface: '#fdf4ff',
      surfaceAlt: '#fae8ff',
      text: '#4a044e',
      textMuted: '#86198f',
      accent: '#d946ef',
      accentHover: '#c026d3',
      border: '#f0abfc',
    },
    gradients: {
      hero: 'linear-gradient(135deg, #fef7ff 0%, #fdf4ff 50%, #fae8ff 100%)',
      cta: 'linear-gradient(135deg, #d946ef 0%, #a855f7 100%)',
      card: 'linear-gradient(180deg, #fdf4ff 0%, #fae8ff 100%)',
    },
  },
  professional: {
    name: '프로페셔널',
    colors: {
      background: '#f8fafc',
      surface: '#ffffff',
      surfaceAlt: '#f1f5f9',
      text: '#0f172a',
      textMuted: '#475569',
      accent: '#1e40af',
      accentHover: '#1e3a8a',
      border: '#cbd5e1',
    },
    gradients: {
      hero: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)',
      cta: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
      card: 'linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)',
    },
  },
};

// ============================================
// Icon Mapping
// ============================================

const ICON_MAPPING: Record<string, string> = {
  star: '⭐',
  check: '✓',
  heart: '❤️',
  lightning: '⚡',
  shield: '🛡️',
  clock: '⏰',
  gift: '🎁',
  chart: '📊',
  book: '📖',
  user: '👤',
  sparkles: '✨',
  fire: '🔥',
  sun: '☀️',
  moon: '🌙',
  crown: '👑',
  diamond: '💎',
  rocket: '🚀',
  target: '🎯',
  trophy: '🏆',
  medal: '🏅',
  default: '●',
};

function getIcon(suggestion: string): string {
  const lowerSuggestion = suggestion.toLowerCase();
  for (const [key, icon] of Object.entries(ICON_MAPPING)) {
    if (lowerSuggestion.includes(key)) {
      return icon;
    }
  }
  return ICON_MAPPING.default;
}

// ============================================
// Generate Page from AI Analysis
// ============================================

export function generatePageFromAnalysis(content: AnalyzedContent): {
  sections: Section[];
  productInfo: ProductInfo;
  mediaPrompts: AnalyzedContent['mediaPrompts'];
} {
  const theme = THEME_CONFIGS[content.theme.mood] || THEME_CONFIGS.modern;

  // Override with AI-suggested colors if provided
  const colors = {
    ...theme.colors,
    ...(content.theme.colorSuggestions.primary && { accent: content.theme.colorSuggestions.primary }),
    ...(content.theme.colorSuggestions.background && { background: content.theme.colorSuggestions.background }),
  };

  const sections: Section[] = [];
  let order = 0;

  // ============================================
  // 1. Hero Section - Immersive & Impactful
  // ============================================
  sections.push({
    id: uuidv4(),
    type: 'hero',
    name: '히어로 섹션',
    order: order++,
    isLocked: false,
    style: {
      backgroundColor: colors.background,
      backgroundImage: theme.gradients.hero,
      padding: '120px 24px',
      minHeight: '90vh',
    },
    components: [
      // Badge/Label
      {
        id: uuidv4(),
        type: 'text',
        content: `✨ ${content.product.category || '프리미엄 서비스'}`,
        style: {
          fontSize: '14px',
          textAlign: 'center',
          color: colors.accent,
          margin: '0 0 24px 0',
          letterSpacing: '2px',
          fontWeight: '600',
        },
      },
      // Main Headline
      {
        id: uuidv4(),
        type: 'heading',
        level: 1,
        content: content.sections.hero.headline || content.product.name,
        style: {
          fontSize: '56px',
          fontWeight: '800',
          textAlign: 'center',
          color: colors.text,
          letterSpacing: '-1px',
          margin: '0 0 24px 0',
        },
      },
      // Subheadline
      {
        id: uuidv4(),
        type: 'heading',
        level: 2,
        content: content.sections.hero.subheadline || content.product.tagline,
        style: {
          fontSize: '24px',
          fontWeight: '400',
          textAlign: 'center',
          color: colors.textMuted,
          margin: '0 0 16px 0',
          lineHeight: '1.6',
        },
      },
      // Visual Description
      {
        id: uuidv4(),
        type: 'text',
        content: content.sections.hero.visualDescription || content.product.description,
        style: {
          fontSize: '18px',
          textAlign: 'center',
          color: colors.textMuted,
          lineHeight: '1.8',
          margin: '0 auto 48px auto',
          maxWidth: '600px',
        },
      },
      // Hero Image Placeholder
      {
        id: uuidv4(),
        type: 'image',
        src: '',
        alt: content.product.name,
        style: {
          width: '100%',
          maxWidth: '800px',
          margin: '0 auto 48px auto',
          borderRadius: '16px',
          backgroundColor: colors.surfaceAlt,
          minHeight: '400px',
        },
      } as EditorComponent,
      // CTA Button
      {
        id: uuidv4(),
        type: 'button',
        content: content.sections.hero.ctaText || '지금 시작하기',
        variant: 'primary',
        size: 'lg',
        style: {
          margin: '0 auto',
          backgroundColor: colors.accent,
          color: colors.background,
          padding: '20px 48px',
          fontSize: '18px',
          fontWeight: '700',
          borderRadius: '50px',
        },
      },
    ] as EditorComponent[],
  });

  // ============================================
  // 2. Stats/Trust Section (if available)
  // ============================================
  if (content.sections.socialProof.stats && content.sections.socialProof.stats.length > 0) {
    sections.push({
      id: uuidv4(),
      type: 'custom',
      name: '신뢰 지표',
      order: order++,
      isLocked: false,
      style: {
        backgroundColor: colors.surface,
        padding: '60px 24px',
      },
      components: [
        ...content.sections.socialProof.stats.map((stat) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: `${stat.value}\n${stat.label}`,
          style: {
            fontSize: '18px',
            textAlign: 'center' as const,
            color: colors.text,
            padding: '24px',
          },
        })),
      ],
    });
  }

  // ============================================
  // 3. Features Section - Grid Layout
  // ============================================
  if (content.sections.features.items.length > 0) {
    sections.push({
      id: uuidv4(),
      type: 'features',
      name: '주요 특징',
      order: order++,
      isLocked: false,
      style: {
        backgroundColor: colors.background,
        padding: '100px 24px',
      },
      components: [
        // Section Title
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: content.sections.features.title || '왜 선택해야 할까요?',
          style: {
            fontSize: '44px',
            fontWeight: '700',
            textAlign: 'center',
            color: colors.text,
            margin: '0 0 16px 0',
          },
        },
        // Section Description
        {
          id: uuidv4(),
          type: 'text',
          content: content.product.uniqueValue || '다른 서비스와는 차원이 다릅니다',
          style: {
            fontSize: '18px',
            textAlign: 'center',
            color: colors.textMuted,
            margin: '0 0 64px 0',
          },
        },
        // Feature Cards
        ...content.sections.features.items.map((feature, index) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: `${getIcon(feature.iconSuggestion)}\n\n${String(index + 1).padStart(2, '0')}\n${feature.title}\n\n${feature.description}`,
          style: {
            fontSize: '16px',
            color: colors.text,
            backgroundColor: colors.surface,
            padding: '40px 32px',
            borderRadius: '20px',
            margin: '12px',
            lineHeight: '1.8',
            textAlign: 'center' as const,
            border: `1px solid ${colors.border}`,
          },
        })),
      ] as EditorComponent[],
    });
  }

  // ============================================
  // 4. Benefits Section - Alternating Layout
  // ============================================
  if (content.sections.benefits.items.length > 0) {
    sections.push({
      id: uuidv4(),
      type: 'custom',
      name: '이점 섹션',
      order: order++,
      isLocked: false,
      style: {
        backgroundColor: colors.surface,
        padding: '100px 24px',
      },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: content.sections.benefits.title || '얻을 수 있는 가치',
          style: {
            fontSize: '44px',
            fontWeight: '700',
            textAlign: 'center',
            color: colors.text,
            margin: '0 0 64px 0',
          },
        },
        ...content.sections.benefits.items.map((benefit) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: `${benefit.title}\n\n${benefit.description}`,
          style: {
            fontSize: '18px',
            color: colors.text,
            padding: '32px',
            borderLeft: `4px solid ${colors.accent}`,
            backgroundColor: colors.surfaceAlt,
            margin: '24px 0',
            lineHeight: '1.8',
          },
        })),
      ] as EditorComponent[],
    });
  }

  // ============================================
  // 5. Gallery Section - Image Showcase
  // ============================================
  sections.push({
    id: uuidv4(),
    type: 'gallery',
    name: '갤러리',
    order: order++,
    isLocked: false,
    style: {
      backgroundColor: colors.background,
      padding: '100px 24px',
    },
    components: [
      {
        id: uuidv4(),
        type: 'heading',
        level: 2,
        content: '📸 상세 이미지',
        style: {
          fontSize: '44px',
          fontWeight: '700',
          textAlign: 'center',
          color: colors.text,
          margin: '0 0 64px 0',
        },
      },
      // Placeholder for gallery images
      ...Array.from({ length: 3 }, (_, i) => ({
        id: uuidv4(),
        type: 'image' as const,
        src: '',
        alt: `Gallery image ${i + 1}`,
        style: {
          width: '100%',
          maxWidth: '400px',
          margin: '16px',
          borderRadius: '16px',
          backgroundColor: colors.surfaceAlt,
          minHeight: '300px',
        },
      })),
    ] as EditorComponent[],
  });

  // ============================================
  // 6. Reviews Section - Social Proof
  // ============================================
  if (content.sections.socialProof.reviews.length > 0) {
    sections.push({
      id: uuidv4(),
      type: 'reviews',
      name: '고객 후기',
      order: order++,
      isLocked: false,
      style: {
        backgroundColor: colors.surface,
        padding: '100px 24px',
      },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '💬 실제 고객 후기',
          style: {
            fontSize: '44px',
            fontWeight: '700',
            textAlign: 'center',
            color: colors.text,
            margin: '0 0 64px 0',
          },
        },
        ...content.sections.socialProof.reviews.map((review) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: `"${review.text}"\n\n— ${review.author}${review.role ? `, ${review.role}` : ''}${review.rating ? `\n${'⭐'.repeat(review.rating)}` : ''}`,
          style: {
            fontSize: '18px',
            textAlign: 'center' as const,
            color: colors.text,
            backgroundColor: colors.surfaceAlt,
            padding: '48px 40px',
            borderRadius: '20px',
            margin: '16px',
            lineHeight: '1.8',
            fontStyle: 'italic',
          },
        })),
      ] as EditorComponent[],
    });
  }

  // ============================================
  // 7. FAQ Section
  // ============================================
  if (content.sections.faq.items.length > 0) {
    sections.push({
      id: uuidv4(),
      type: 'faq',
      name: 'FAQ',
      order: order++,
      isLocked: false,
      style: {
        backgroundColor: colors.background,
        padding: '100px 24px',
      },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '❓ 자주 묻는 질문',
          style: {
            fontSize: '44px',
            fontWeight: '700',
            textAlign: 'center',
            color: colors.text,
            margin: '0 0 64px 0',
          },
        },
        ...content.sections.faq.items.map((faq) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: `Q. ${faq.question}\n\nA. ${faq.answer}`,
          style: {
            fontSize: '16px',
            color: colors.text,
            backgroundColor: colors.surface,
            padding: '32px',
            borderRadius: '16px',
            margin: '16px 0',
            lineHeight: '1.8',
            border: `1px solid ${colors.border}`,
          },
        })),
      ] as EditorComponent[],
    });
  }

  // ============================================
  // 8. Final CTA Section
  // ============================================
  sections.push({
    id: uuidv4(),
    type: 'cta',
    name: 'CTA 섹션',
    order: order++,
    isLocked: false,
    style: {
      backgroundColor: colors.accent,
      backgroundImage: theme.gradients.cta,
      padding: '120px 24px',
    },
    components: [
      {
        id: uuidv4(),
        type: 'heading',
        level: 2,
        content: content.sections.cta.headline || '지금 바로 시작하세요',
        style: {
          fontSize: '48px',
          fontWeight: '700',
          textAlign: 'center',
          color: '#ffffff',
          margin: '0 0 24px 0',
        },
      },
      {
        id: uuidv4(),
        type: 'text',
        content: content.sections.cta.description || '더 이상 망설이지 마세요',
        style: {
          fontSize: '20px',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.9)',
          margin: '0 0 16px 0',
          lineHeight: '1.8',
        },
      },
      ...(content.sections.cta.urgencyText ? [{
        id: uuidv4(),
        type: 'text' as const,
        content: `🔥 ${content.sections.cta.urgencyText}`,
        style: {
          fontSize: '16px',
          textAlign: 'center' as const,
          color: 'rgba(255,255,255,0.8)',
          margin: '0 0 48px 0',
        },
      }] : []),
      {
        id: uuidv4(),
        type: 'button',
        content: content.sections.cta.buttonText || '시작하기 →',
        variant: 'secondary',
        size: 'lg',
        style: {
          margin: '0 auto',
          backgroundColor: '#ffffff',
          color: colors.accent,
          padding: '24px 64px',
          fontSize: '20px',
          fontWeight: '700',
          borderRadius: '50px',
        },
      },
    ] as EditorComponent[],
  });

  // Build ProductInfo for store
  const productInfo: ProductInfo = {
    name: content.product.name,
    category: content.product.category,
    description: content.product.description,
    features: content.sections.features.items.map(f => f.title),
    targetAudience: content.product.targetAudience,
    tone: content.theme.mood as ProductInfo['tone'],
  };

  return {
    sections,
    productInfo,
    mediaPrompts: content.mediaPrompts,
  };
}

// ============================================
// Parse User Intent (Enhanced)
// ============================================

export function parseUserIntent(message: string): {
  intent: string;
  params: Record<string, unknown>;
  isComplexRequest: boolean;
  requiresAI: boolean;
} {
  const lowerMessage = message.toLowerCase();
  const messageLength = message.length;

  // Detect complex requests that need AI analysis
  const complexIndicators = [
    message.includes('특징') && (message.includes('01') || message.includes('1.')),
    message.includes('[') && message.includes(']'),
    (message.match(/\d+\.\s+/g)?.length ?? 0) >= 2,
    messageLength > 200,
    message.includes('상세페이지') && messageLength > 100,
    message.includes('구성') && message.includes('내용'),
  ];

  const isComplexRequest = complexIndicators.filter(Boolean).length >= 2;
  const requiresAI = isComplexRequest || messageLength > 300;

  // Page creation intent
  if (
    lowerMessage.includes('상세페이지') &&
    (lowerMessage.includes('만들') || lowerMessage.includes('생성') ||
     lowerMessage.includes('시작') || lowerMessage.includes('제작'))
  ) {
    return { intent: 'create_page', params: {}, isComplexRequest, requiresAI };
  }

  // Section addition
  if (lowerMessage.includes('추가') || lowerMessage.includes('넣어')) {
    const sectionTypes: { keywords: string[]; type: SectionType }[] = [
      { keywords: ['히어로', 'hero', '메인', '상단'], type: 'hero' },
      { keywords: ['특징', 'feature', '기능'], type: 'features' },
      { keywords: ['갤러리', 'gallery', '이미지', '사진'], type: 'gallery' },
      { keywords: ['리뷰', 'review', '후기', '고객'], type: 'reviews' },
      { keywords: ['faq', '질문', '문의', '자주'], type: 'faq' },
      { keywords: ['비교', 'comparison', '대비', '차이'], type: 'comparison' },
      { keywords: ['cta', '구매', '행동', '버튼', '전환'], type: 'cta' },
    ];

    for (const { keywords, type } of sectionTypes) {
      if (keywords.some((k) => lowerMessage.includes(k))) {
        return { intent: 'add_section', params: { sectionType: type }, isComplexRequest: false, requiresAI: false };
      }
    }
    return { intent: 'add_section', params: { sectionType: 'custom' }, isComplexRequest: false, requiresAI: false };
  }

  // Style changes
  if (lowerMessage.includes('색') || lowerMessage.includes('컬러') ||
      lowerMessage.includes('테마') || lowerMessage.includes('스타일')) {
    return { intent: 'update_style', params: { type: 'theme' }, isComplexRequest: false, requiresAI: false };
  }

  // Media generation
  if ((lowerMessage.includes('이미지') || lowerMessage.includes('사진')) &&
      (lowerMessage.includes('생성') || lowerMessage.includes('만들'))) {
    return { intent: 'generate_image', params: {}, isComplexRequest: false, requiresAI: true };
  }

  if ((lowerMessage.includes('영상') || lowerMessage.includes('비디오') || lowerMessage.includes('동영상')) &&
      (lowerMessage.includes('생성') || lowerMessage.includes('만들'))) {
    return { intent: 'generate_video', params: {}, isComplexRequest: false, requiresAI: true };
  }

  // Content updates
  if (lowerMessage.includes('바꿔') || lowerMessage.includes('수정') || lowerMessage.includes('변경')) {
    return { intent: 'update_content', params: {}, isComplexRequest: false, requiresAI: false };
  }

  // Removal
  if (lowerMessage.includes('삭제') || lowerMessage.includes('제거')) {
    return { intent: 'remove_section', params: {}, isComplexRequest: false, requiresAI: false };
  }

  return { intent: 'general', params: {}, isComplexRequest, requiresAI };
}

// ============================================
// Process Message (Non-AI Fallback)
// ============================================

export async function processMessageSimple(
  message: string,
  currentSections: Section[],
  productInfo: ProductInfo | null
): Promise<GeneratePageResponse> {
  const intent = parseUserIntent(message);
  const actions: PageAction[] = [];
  let responseMessage = '';
  const suggestedFollowUps: string[] = [];

  // If complex request, suggest AI processing
  if (intent.requiresAI) {
    return {
      message: 'AI 분석이 필요한 복잡한 요청입니다. 잠시만 기다려주세요...',
      actions: [{
        type: 'update_content',
        description: 'AI 분석 시작',
        data: { requiresAI: true, originalMessage: message },
      }],
      suggestedFollowUps: [],
    };
  }

  switch (intent.intent) {
    case 'create_page': {
      responseMessage = '어떤 제품/서비스의 상세페이지를 만들까요?\n\n자세한 정보(특징, 타겟 고객, 분위기 등)를 알려주시면 AI가 더 풍부한 페이지를 생성합니다!';
      suggestedFollowUps.push(
        '사주 운세 서비스 상세페이지',
        '스킨케어 제품 소개 페이지',
        '앱 서비스 랜딩페이지'
      );
      break;
    }

    case 'generate_image':
    case 'generate_video': {
      const mediaType = intent.intent === 'generate_image' ? '이미지' : '비디오';
      actions.push({
        type: intent.intent as PageAction['type'],
        description: `AI ${mediaType} 생성`,
        data: { prompt: message },
      });
      responseMessage = `${mediaType}를 생성하고 있습니다... AI가 최적화된 프롬프트로 고품질 ${mediaType}를 만들어드립니다.`;
      break;
    }

    default: {
      if (currentSections.length === 0) {
        responseMessage = '안녕하세요! AI 상세페이지 제작을 도와드립니다.\n\n어떤 제품/서비스의 상세페이지를 만들까요?\n\n자세한 정보를 알려주시면 AI가 분석하여 완성도 높은 페이지를 생성합니다!';
        suggestedFollowUps.push(
          '상세페이지 만들어줘',
          '프리미엄 운세 서비스 페이지 제작',
        );
      } else {
        responseMessage = '무엇을 도와드릴까요?\n\n• 섹션 추가/수정/삭제\n• AI 이미지/비디오 생성\n• 스타일 변경';
        suggestedFollowUps.push('리뷰 섹션 추가', 'AI 이미지 생성', '테마 변경');
      }
    }
  }

  return {
    message: responseMessage,
    actions,
    suggestedFollowUps,
  };
}

// ============================================
// Process Message (Main Entry Point)
// ============================================

export async function processMessage(
  message: string,
  currentSections: Section[],
  productInfo: ProductInfo | null,
  conversationHistory: { role: string; content: string }[]
): Promise<GeneratePageResponse> {
  const intent = parseUserIntent(message);

  // If complex request requiring AI, use the analyze API
  if (intent.requiresAI && intent.intent === 'create_page') {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/ai/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: message,
          productInfo,
          conversationHistory,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.analyzedContent) {
          const { sections, productInfo: newProductInfo, mediaPrompts } = generatePageFromAnalysis(data.analyzedContent);
          return {
            message: '상세페이지를 생성했습니다! 오른쪽에서 결과를 확인해보세요.',
            actions: [
              {
                type: 'add_section',
                description: '상세페이지 생성',
                data: {
                  sections,
                  productInfo: newProductInfo,
                  mediaPrompts,
                },
              },
            ],
            suggestedFollowUps: [
              '리뷰 섹션 추가해줘',
              'FAQ 섹션 넣어줘',
              '색상 바꿔줘',
            ],
          };
        }
      }
    } catch (error) {
      console.error('AI analysis error:', error);
    }
  }

  // Handle section addition
  if (intent.intent === 'add_section') {
    const sectionType = intent.params.sectionType as SectionType;
    const newSection = createSection(sectionType, productInfo);

    return {
      message: `${newSection.name} 섹션을 추가했습니다.`,
      actions: [
        {
          type: 'add_section',
          description: `${newSection.name} 추가`,
          data: { section: newSection },
        },
      ],
      suggestedFollowUps: [
        '다른 섹션도 추가해줘',
        '스타일 변경해줘',
      ],
    };
  }

  // Fallback to simple processing
  return processMessageSimple(message, currentSections, productInfo);
}

// ============================================
// Create Section Helper
// ============================================

function createSection(type: SectionType, productInfo: ProductInfo | null): Section {
  const baseStyle = {
    padding: '80px 24px',
    backgroundColor: '#ffffff',
  };

  const sectionTemplates: Record<SectionType, () => Section> = {
    hero: () => ({
      id: uuidv4(),
      type: 'hero',
      name: '히어로 섹션',
      order: 0,
      isLocked: false,
      style: { ...baseStyle, minHeight: '80vh' },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 1,
          content: productInfo?.name || '제품명',
          style: { fontSize: '48px', fontWeight: '700', textAlign: 'center' },
        },
        {
          id: uuidv4(),
          type: 'text',
          content: productInfo?.description || '제품 설명을 입력하세요',
          style: { fontSize: '18px', textAlign: 'center', color: '#666' },
        },
        {
          id: uuidv4(),
          type: 'button',
          content: '시작하기',
          variant: 'primary',
          size: 'lg',
          style: { margin: '24px auto' },
        },
      ] as EditorComponent[],
    }),
    features: () => ({
      id: uuidv4(),
      type: 'features',
      name: '특징 섹션',
      order: 0,
      isLocked: false,
      style: baseStyle,
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '주요 특징',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        },
        ...(productInfo?.features || ['특징 1', '특징 2', '특징 3']).map((feature) => ({
          id: uuidv4(),
          type: 'text' as const,
          content: feature,
          style: { fontSize: '16px', padding: '24px', backgroundColor: '#f8f9fa', borderRadius: '12px', margin: '12px' },
        })),
      ] as EditorComponent[],
    }),
    gallery: () => ({
      id: uuidv4(),
      type: 'gallery',
      name: '갤러리 섹션',
      order: 0,
      isLocked: false,
      style: baseStyle,
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '갤러리',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        },
      ] as EditorComponent[],
    }),
    reviews: () => ({
      id: uuidv4(),
      type: 'reviews',
      name: '리뷰 섹션',
      order: 0,
      isLocked: false,
      style: { ...baseStyle, backgroundColor: '#f8f9fa' },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '고객 후기',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        },
        {
          id: uuidv4(),
          type: 'text',
          content: '"정말 좋은 제품입니다!"\n- 고객 A',
          style: { fontSize: '16px', textAlign: 'center', fontStyle: 'italic', padding: '24px' },
        },
      ] as EditorComponent[],
    }),
    faq: () => ({
      id: uuidv4(),
      type: 'faq',
      name: 'FAQ 섹션',
      order: 0,
      isLocked: false,
      style: baseStyle,
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '자주 묻는 질문',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        },
        {
          id: uuidv4(),
          type: 'text',
          content: 'Q. 질문 1?\nA. 답변 1',
          style: { fontSize: '16px', padding: '24px', backgroundColor: '#f8f9fa', borderRadius: '12px', margin: '12px 0' },
        },
      ] as EditorComponent[],
    }),
    comparison: () => ({
      id: uuidv4(),
      type: 'comparison',
      name: '비교 섹션',
      order: 0,
      isLocked: false,
      style: baseStyle,
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '비교',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        },
      ] as EditorComponent[],
    }),
    cta: () => ({
      id: uuidv4(),
      type: 'cta',
      name: 'CTA 섹션',
      order: 0,
      isLocked: false,
      style: { ...baseStyle, backgroundColor: '#3b82f6', color: '#ffffff' },
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '지금 시작하세요',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', color: '#ffffff' },
        },
        {
          id: uuidv4(),
          type: 'button',
          content: '시작하기 →',
          variant: 'secondary',
          size: 'lg',
          style: { margin: '24px auto', backgroundColor: '#ffffff', color: '#3b82f6' },
        },
      ] as EditorComponent[],
    }),
    custom: () => ({
      id: uuidv4(),
      type: 'custom',
      name: '커스텀 섹션',
      order: 0,
      isLocked: false,
      style: baseStyle,
      components: [
        {
          id: uuidv4(),
          type: 'text',
          content: '내용을 입력하세요',
          style: { fontSize: '16px', textAlign: 'center' },
        },
      ] as EditorComponent[],
    }),
  };

  return sectionTemplates[type]?.() || sectionTemplates.custom();
}

// ============================================
// Export Types
// ============================================

export type { ProductInfo, PageAction, GeneratePageResponse } from '@/types/chat';
