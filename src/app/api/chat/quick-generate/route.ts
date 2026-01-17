// ============================================
// VividPage AI - Quick Generate API
// 한 번의 프롬프트로 상세페이지 생성
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { generatePageFromAnalysis, type AnalyzedContent } from '@/lib/ai/page-generator';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt } = body as { prompt: string };

    if (!prompt || prompt.trim().length < 10) {
      return NextResponse.json(
        { error: '제품/서비스에 대한 설명을 더 자세히 입력해주세요.' },
        { status: 400 }
      );
    }

    // Step 1: Analyze the prompt with AI
    const analysisResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert at analyzing product/service descriptions and extracting structured information for landing page creation.

Analyze the user's input and extract:
1. Product/service details
2. Target audience
3. Key features and benefits
4. Appropriate mood/theme
5. Marketing copy suggestions

Respond ONLY with valid JSON in Korean.`,
        },
        {
          role: 'user',
          content: `Analyze this product/service description and create comprehensive landing page content:

"${prompt}"

Respond with JSON:
{
  "product": {
    "name": "제품/서비스명",
    "category": "physical|digital|service|subscription",
    "tagline": "한 줄 슬로건",
    "description": "상세 설명",
    "uniqueValue": "차별화 포인트",
    "targetAudience": "타겟 고객",
    "priceInfo": "가격 정보 (있으면)"
  },
  "theme": {
    "mood": "mystical|luxury|modern|warm|playful|professional",
    "visualStyle": "시각적 스타일 설명"
  },
  "sections": {
    "hero": {
      "headline": "메인 헤드라인",
      "subheadline": "서브 헤드라인",
      "ctaText": "CTA 버튼 텍스트",
      "visualDescription": "히어로 이미지 설명"
    },
    "features": {
      "title": "특징 섹션 제목",
      "items": [
        { "title": "특징1", "description": "설명1", "iconSuggestion": "star|check|lightning|shield|heart|rocket" }
      ]
    },
    "benefits": {
      "title": "혜택 섹션 제목",
      "items": [
        { "title": "혜택1", "description": "설명1" }
      ]
    },
    "socialProof": {
      "reviews": [
        { "text": "후기 내용", "author": "작성자", "role": "직함", "rating": 5 }
      ],
      "stats": [
        { "value": "100+", "label": "통계 라벨" }
      ]
    },
    "faq": {
      "items": [
        { "question": "질문", "answer": "답변" }
      ]
    },
    "cta": {
      "headline": "CTA 헤드라인",
      "description": "CTA 설명",
      "buttonText": "버튼 텍스트",
      "urgencyText": "긴급성 메시지"
    }
  },
  "suggestedSections": ["hero", "features", "benefits", "reviews", "faq", "cta"]
}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 3000,
      response_format: { type: 'json_object' },
    });

    const analysisContent = analysisResponse.choices[0]?.message?.content;
    if (!analysisContent) {
      throw new Error('AI 분석 실패');
    }

    const analysisData = JSON.parse(analysisContent);

    // Step 2: Build analyzed content structure
    const analyzedContent: AnalyzedContent = {
      product: {
        name: analysisData.product?.name || '제품',
        category: analysisData.product?.category || 'service',
        tagline: analysisData.product?.tagline || '',
        description: analysisData.product?.description || '',
        uniqueValue: analysisData.product?.uniqueValue || '',
        targetAudience: analysisData.product?.targetAudience || '',
        priceInfo: analysisData.product?.priceInfo,
      },
      theme: {
        mood: analysisData.theme?.mood || 'modern',
        colorSuggestions: getColorSuggestions(analysisData.theme?.mood || 'modern'),
        visualStyle: analysisData.theme?.visualStyle || '',
      },
      sections: {
        hero: analysisData.sections?.hero || {
          headline: analysisData.product?.name || '제품명',
          subheadline: analysisData.product?.tagline || '',
          ctaText: '시작하기',
          visualDescription: '',
        },
        features: analysisData.sections?.features || { title: '주요 특징', items: [] },
        benefits: analysisData.sections?.benefits || { title: '혜택', items: [] },
        socialProof: analysisData.sections?.socialProof || { reviews: [], stats: [] },
        faq: analysisData.sections?.faq || { items: [] },
        cta: analysisData.sections?.cta || {
          headline: '지금 시작하세요',
          description: '',
          buttonText: '시작하기',
        },
      },
      mediaPrompts: {
        heroImage: generateImagePrompt(analysisData, 'hero'),
        heroVideo: generateVideoPrompt(analysisData),
        featureImages: [],
        backgroundImage: generateImagePrompt(analysisData, 'background'),
      },
      suggestedSections: analysisData.suggestedSections || ['hero', 'features', 'benefits', 'cta'],
    };

    // Step 3: Generate page sections
    const { sections, productInfo, mediaPrompts } = generatePageFromAnalysis(analyzedContent);

    // Step 4: Return response
    return NextResponse.json({
      success: true,
      message: `"${analysisData.product?.name || '제품'}" 상세페이지가 생성되었습니다!`,
      analysis: {
        productName: analysisData.product?.name,
        mood: analysisData.theme?.mood,
        sectionsCount: sections.length,
      },
      actions: [
        {
          type: 'add_section',
          description: '상세페이지 섹션 생성',
          data: {
            sections,
            productInfo,
            mediaPrompts,
          },
        },
      ],
    });
  } catch (error) {
    console.error('Quick generate error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : '페이지 생성 중 오류가 발생했습니다.',
        success: false,
      },
      { status: 500 }
    );
  }
}

// ============================================
// Helper Functions
// ============================================

function getColorSuggestions(mood: string) {
  const colorMaps: Record<string, { primary: string; secondary: string; accent: string; background: string }> = {
    mystical: { primary: '#ffd700', secondary: '#6b46c1', accent: '#ffd700', background: '#0a0a1a' },
    luxury: { primary: '#c9a962', secondary: '#1a1a1a', accent: '#c9a962', background: '#0f0f0f' },
    modern: { primary: '#3b82f6', secondary: '#1e40af', accent: '#3b82f6', background: '#ffffff' },
    warm: { primary: '#ea580c', secondary: '#c2410c', accent: '#ea580c', background: '#fffbf5' },
    playful: { primary: '#d946ef', secondary: '#a855f7', accent: '#d946ef', background: '#fef7ff' },
    professional: { primary: '#1e40af', secondary: '#1e3a8a', accent: '#1e40af', background: '#f8fafc' },
  };
  return colorMaps[mood] || colorMaps.modern;
}

function generateImagePrompt(data: Record<string, unknown>, type: string): string {
  const mood = (data.theme as Record<string, string>)?.mood || 'modern';
  const productName = (data.product as Record<string, string>)?.name || 'product';

  const moodStyles: Record<string, string> = {
    mystical: 'ethereal glow, cosmic atmosphere, stars and constellations',
    luxury: 'elegant luxury, gold accents, premium feel',
    modern: 'clean minimal, professional, bright and airy',
    warm: 'warm natural lighting, cozy atmosphere',
    playful: 'vibrant colors, energetic, fun and dynamic',
    professional: 'corporate professional, trustworthy, clean',
  };

  const style = moodStyles[mood] || moodStyles.modern;

  if (type === 'hero') {
    return `Commercial product photography, ${productName}, ${style}, hero banner style, high quality, 8k`;
  }
  return `Abstract background, ${style}, suitable for text overlay`;
}

function generateVideoPrompt(data: Record<string, unknown>): string {
  const mood = (data.theme as Record<string, string>)?.mood || 'modern';
  const productName = (data.product as Record<string, string>)?.name || 'product';

  return `Cinematic product video, ${productName}, ${mood} style, 5 seconds, smooth camera movement`;
}
