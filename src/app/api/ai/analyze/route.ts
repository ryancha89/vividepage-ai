// ============================================
// VividPage AI - Content Analysis API
// OpenAI를 사용한 복잡한 요청 분석 및 구조화
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================
// Types
// ============================================

export interface AnalyzedContent {
  // 제품/서비스 기본 정보
  product: {
    name: string;
    category: string;
    tagline: string;
    description: string;
    uniqueValue: string;
    targetAudience: string;
    priceInfo?: string;
  };

  // 테마 및 톤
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

  // 섹션별 콘텐츠
  sections: {
    hero: {
      headline: string;
      subheadline: string;
      ctaText: string;
      visualDescription: string;
    };
    features: {
      title: string;
      items: {
        title: string;
        description: string;
        iconSuggestion: string;
      }[];
    };
    benefits: {
      title: string;
      items: {
        title: string;
        description: string;
      }[];
    };
    socialProof: {
      reviews: {
        text: string;
        author: string;
        role?: string;
        rating?: number;
      }[];
      stats?: {
        value: string;
        label: string;
      }[];
    };
    faq: {
      items: {
        question: string;
        answer: string;
      }[];
    };
    cta: {
      headline: string;
      description: string;
      buttonText: string;
      urgencyText?: string;
    };
  };

  // AI 생성용 프롬프트
  mediaPrompts: {
    heroImage: string;
    heroVideo?: string;
    featureImages: string[];
    backgroundImage?: string;
  };

  // 추가 추천 섹션
  suggestedSections: string[];
}

// ============================================
// System Prompt for Analysis
// ============================================

const ANALYSIS_SYSTEM_PROMPT = `당신은 상세페이지 콘텐츠 전문가입니다. 사용자의 요청을 분석하여 고품질 상세페이지를 위한 구조화된 데이터를 생성합니다.

## 분석 원칙:
1. 사용자가 명시적으로 제공한 정보는 그대로 사용
2. 누락된 정보는 맥락에 맞게 창의적으로 보완
3. 제품/서비스의 핵심 가치와 타겟 고객을 정확히 파악
4. 감성적이고 설득력 있는 카피라이팅 작성
5. 시각적 요소(이미지/비디오)를 위한 구체적인 프롬프트 생성

## 테마 분류 기준:
- mystical: 신비로운, 운세, 타로, 점술, 영적 서비스
- luxury: 고급, 프리미엄, VIP, 명품
- modern: 현대적, 깔끔, 미니멀, 테크
- warm: 따뜻한, 친근한, 가족적, 건강
- playful: 재미있는, 귀여운, 젊은, 트렌디
- professional: 전문적, 비즈니스, B2B, 신뢰

## 이미지/비디오 프롬프트 작성 가이드:
- 영어로 작성
- 구체적인 시각적 요소 포함
- 분위기와 조명 명시
- 카메라 앵글/구도 제안
- 제품/서비스 특성 반영`;

// ============================================
// POST Handler
// ============================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, existingProductInfo, conversationHistory } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Build context from conversation history
    const contextMessages = conversationHistory?.slice(-5).map((msg: { role: string; content: string }) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    })) || [];

    // Add existing product info to context
    let contextInfo = '';
    if (existingProductInfo) {
      contextInfo = `\n\n[기존 제품 정보]\n${JSON.stringify(existingProductInfo, null, 2)}`;
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: ANALYSIS_SYSTEM_PROMPT },
        ...contextMessages,
        {
          role: 'user',
          content: `다음 요청을 분석하여 상세페이지 콘텐츠를 JSON 형식으로 생성해주세요.${contextInfo}

[사용자 요청]
${message}

응답은 반드시 유효한 JSON 형식으로만 답변하세요. 추가 설명 없이 JSON만 반환합니다.
JSON 스키마:
{
  "product": {
    "name": "제품명",
    "category": "카테고리",
    "tagline": "한 줄 슬로건",
    "description": "2-3문장 설명",
    "uniqueValue": "핵심 차별점",
    "targetAudience": "타겟 고객",
    "priceInfo": "가격 정보 (있는 경우)"
  },
  "theme": {
    "mood": "mystical|luxury|modern|warm|playful|professional",
    "colorSuggestions": {
      "primary": "#hex",
      "secondary": "#hex",
      "accent": "#hex",
      "background": "#hex"
    },
    "visualStyle": "시각적 스타일 설명"
  },
  "sections": {
    "hero": {
      "headline": "메인 헤드라인",
      "subheadline": "서브 헤드라인",
      "ctaText": "CTA 버튼 텍스트",
      "visualDescription": "히어로 영역 시각적 설명"
    },
    "features": {
      "title": "섹션 타이틀",
      "items": [
        {"title": "특징1", "description": "설명", "iconSuggestion": "아이콘 이름"}
      ]
    },
    "benefits": {
      "title": "섹션 타이틀",
      "items": [
        {"title": "이점1", "description": "설명"}
      ]
    },
    "socialProof": {
      "reviews": [
        {"text": "리뷰 내용", "author": "작성자", "role": "직업/역할", "rating": 5}
      ],
      "stats": [
        {"value": "10,000+", "label": "만족 고객"}
      ]
    },
    "faq": {
      "items": [
        {"question": "질문", "answer": "답변"}
      ]
    },
    "cta": {
      "headline": "CTA 헤드라인",
      "description": "CTA 설명",
      "buttonText": "버튼 텍스트",
      "urgencyText": "긴급성 문구 (선택)"
    }
  },
  "mediaPrompts": {
    "heroImage": "English prompt for hero image generation",
    "heroVideo": "English prompt for hero video (optional)",
    "featureImages": ["prompt1", "prompt2"],
    "backgroundImage": "English prompt for background (optional)"
  },
  "suggestedSections": ["추가 권장 섹션들"]
}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in response');
    }

    // Parse JSON response
    let analyzedContent: AnalyzedContent;
    try {
      // Remove potential markdown code blocks
      const jsonContent = content.replace(/```json\n?|\n?```/g, '').trim();
      analyzedContent = JSON.parse(jsonContent);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Raw content:', content);
      throw new Error('Failed to parse AI response as JSON');
    }

    return NextResponse.json({
      success: true,
      data: analyzedContent,
    });

  } catch (error) {
    console.error('Analysis API error:', error);

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { error: `OpenAI API error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 }
    );
  }
}
