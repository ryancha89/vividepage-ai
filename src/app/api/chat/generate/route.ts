// ============================================
// VividPage AI - Page Generation API
// 수집된 데이터를 기반으로 상세페이지 생성
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { generatePageFromAnalysis, type AnalyzedContent } from '@/lib/ai/page-generator';
import type { CollectedData } from '@/lib/ai/conversation-flow';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { collectedData } = body as { collectedData: Partial<CollectedData> };

    if (!collectedData || !collectedData.productName) {
      return NextResponse.json(
        { error: 'Product information is required' },
        { status: 400 }
      );
    }

    // Convert collected data to analyzed content format using AI
    const analyzedContent = await convertToAnalyzedContent(collectedData);

    // Generate page from analyzed content
    const { sections, productInfo, mediaPrompts } = generatePageFromAnalysis(analyzedContent);

    return NextResponse.json({
      message: '상세페이지가 성공적으로 생성되었습니다!',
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
      mediaPrompts,
    });
  } catch (error) {
    console.error('Generate API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate page' },
      { status: 500 }
    );
  }
}

// ============================================
// Convert Collected Data to Analyzed Content
// ============================================

async function convertToAnalyzedContent(
  data: Partial<CollectedData>
): Promise<AnalyzedContent> {
  try {
    // Use AI to enhance and structure the content
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a marketing expert helping create compelling product landing pages.
Based on the provided product information, generate enhanced marketing content in JSON format.
Keep the tone professional and compelling. Write in Korean.`,
        },
        {
          role: 'user',
          content: `Create enhanced marketing content for:

Product Name: ${data.productName || '제품'}
Product Type: ${data.productType || 'service'}
Description: ${data.productDescription || ''}
Unique Value: ${data.uniqueValue || ''}
Target Audience: ${data.targetAudience || ''}
Features: ${data.features?.join(', ') || ''}
Additional Notes: ${data.additionalNotes || ''}

Generate JSON with this structure:
{
  "hero": {
    "headline": "compelling main headline",
    "subheadline": "supporting subheadline",
    "ctaText": "call to action button text",
    "visualDescription": "brief visual description"
  },
  "features": {
    "title": "features section title",
    "items": [
      { "title": "feature title", "description": "feature description", "iconSuggestion": "icon keyword" }
    ]
  },
  "benefits": {
    "title": "benefits section title",
    "items": [
      { "title": "benefit title", "description": "benefit description" }
    ]
  },
  "socialProof": {
    "reviews": [
      { "text": "review text", "author": "author name", "role": "role/title", "rating": 5 }
    ],
    "stats": [
      { "value": "100+", "label": "stat label" }
    ]
  },
  "faq": {
    "items": [
      { "question": "question", "answer": "answer" }
    ]
  },
  "cta": {
    "headline": "final cta headline",
    "description": "cta description",
    "buttonText": "button text",
    "urgencyText": "optional urgency message"
  }
}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    const aiContent = JSON.parse(content);

    // Build the analyzed content structure
    const analyzedContent: AnalyzedContent = {
      product: {
        name: data.productName || '제품',
        category: data.productType || 'service',
        tagline: aiContent.hero?.subheadline || data.productDescription || '',
        description: data.productDescription || '',
        uniqueValue: data.uniqueValue || '',
        targetAudience: data.targetAudience || '',
        priceInfo: data.priceInfo,
      },
      theme: {
        mood: (data.mood as AnalyzedContent['theme']['mood']) || 'modern',
        colorSuggestions: getColorSuggestions(data.mood || 'modern'),
        visualStyle: getVisualStyle(data.mood || 'modern'),
      },
      sections: {
        hero: aiContent.hero || {
          headline: data.productName || '제품명',
          subheadline: data.productDescription || '',
          ctaText: '지금 시작하기',
          visualDescription: '',
        },
        features: aiContent.features || {
          title: '주요 특징',
          items: (data.features || []).map((f, i) => ({
            title: f,
            description: '',
            iconSuggestion: ['star', 'check', 'lightning', 'shield'][i % 4],
          })),
        },
        benefits: aiContent.benefits || {
          title: '얻을 수 있는 가치',
          items: [],
        },
        socialProof: aiContent.socialProof || {
          reviews: [],
          stats: [],
        },
        faq: aiContent.faq || {
          items: [],
        },
        cta: aiContent.cta || {
          headline: '지금 바로 시작하세요',
          description: '더 이상 망설이지 마세요',
          buttonText: '시작하기 →',
        },
      },
      mediaPrompts: {
        heroImage: generateImagePrompt(data, 'hero'),
        heroVideo: data.includeVideo ? generateVideoPrompt(data) : undefined,
        featureImages: (data.features || []).map((_, i) => generateImagePrompt(data, 'feature', i)),
        backgroundImage: generateImagePrompt(data, 'background'),
      },
      suggestedSections: data.selectedSections || ['hero', 'features', 'benefits', 'cta'],
    };

    return analyzedContent;
  } catch (error) {
    console.error('AI content generation error:', error);
    // Return fallback content
    return createFallbackContent(data);
  }
}

// ============================================
// Helper Functions
// ============================================

function getColorSuggestions(mood: string): AnalyzedContent['theme']['colorSuggestions'] {
  const colorMaps: Record<string, AnalyzedContent['theme']['colorSuggestions']> = {
    mystical: {
      primary: '#ffd700',
      secondary: '#6b46c1',
      accent: '#ffd700',
      background: '#0a0a1a',
    },
    luxury: {
      primary: '#c9a962',
      secondary: '#1a1a1a',
      accent: '#c9a962',
      background: '#0f0f0f',
    },
    modern: {
      primary: '#3b82f6',
      secondary: '#1e40af',
      accent: '#3b82f6',
      background: '#ffffff',
    },
    warm: {
      primary: '#ea580c',
      secondary: '#c2410c',
      accent: '#ea580c',
      background: '#fffbf5',
    },
    playful: {
      primary: '#d946ef',
      secondary: '#a855f7',
      accent: '#d946ef',
      background: '#fef7ff',
    },
    professional: {
      primary: '#1e40af',
      secondary: '#1e3a8a',
      accent: '#1e40af',
      background: '#f8fafc',
    },
  };

  return colorMaps[mood] || colorMaps.modern;
}

function getVisualStyle(mood: string): string {
  const styleMap: Record<string, string> = {
    mystical: 'ethereal, cosmic, magical with starry elements',
    luxury: 'elegant, premium, sophisticated with gold accents',
    modern: 'clean, minimalist, contemporary',
    warm: 'cozy, inviting, natural tones',
    playful: 'vibrant, energetic, colorful',
    professional: 'corporate, trustworthy, clean lines',
  };

  return styleMap[mood] || styleMap.modern;
}

function generateImagePrompt(data: Partial<CollectedData>, type: string, index?: number): string {
  const moodStyles: Record<string, string> = {
    mystical: 'ethereal glow, cosmic atmosphere, stars and constellations, deep purple and gold',
    luxury: 'elegant luxury, gold accents, premium feel, sophisticated lighting',
    modern: 'clean minimal, professional, bright and airy, contemporary design',
    warm: 'warm natural lighting, cozy atmosphere, soft orange tones',
    playful: 'vibrant colors, energetic, fun and dynamic, bright accents',
    professional: 'corporate professional, trustworthy, clean and organized',
  };

  const baseStyle = moodStyles[data.mood || 'modern'];
  const productContext = `${data.productName || 'product'}, ${data.productDescription || ''}`;

  switch (type) {
    case 'hero':
      return `Commercial product photography, ${productContext}, ${baseStyle}, hero banner style, high quality, 8k, centered composition`;
    case 'feature':
      return `Product feature detail shot ${index !== undefined ? index + 1 : ''}, ${productContext}, ${baseStyle}, clean background, professional lighting`;
    case 'background':
      return `Abstract background, ${baseStyle}, subtle texture, non-distracting, suitable for text overlay`;
    default:
      return `${productContext}, ${baseStyle}, professional commercial style`;
  }
}

function generateVideoPrompt(data: Partial<CollectedData>): string {
  const moodStyles: Record<string, string> = {
    mystical: 'slow ethereal motion, cosmic particles, magical atmosphere',
    luxury: 'elegant slow motion, premium reveal, sophisticated transitions',
    modern: 'clean smooth motion, professional pacing, contemporary feel',
    warm: 'gentle natural movement, cozy atmosphere, soft transitions',
    playful: 'dynamic energetic motion, fun transitions, vibrant pace',
    professional: 'corporate smooth motion, trustworthy pacing, clean transitions',
  };

  const style = moodStyles[data.mood || 'modern'];
  return `Cinematic product video, ${data.productName || 'product'}, ${style}, 5 seconds, smooth camera movement, commercial quality`;
}

function createFallbackContent(data: Partial<CollectedData>): AnalyzedContent {
  return {
    product: {
      name: data.productName || '제품',
      category: data.productType || 'service',
      tagline: data.productDescription || '',
      description: data.productDescription || '',
      uniqueValue: data.uniqueValue || '',
      targetAudience: data.targetAudience || '',
      priceInfo: data.priceInfo,
    },
    theme: {
      mood: (data.mood as AnalyzedContent['theme']['mood']) || 'modern',
      colorSuggestions: getColorSuggestions(data.mood || 'modern'),
      visualStyle: getVisualStyle(data.mood || 'modern'),
    },
    sections: {
      hero: {
        headline: data.productName || '제품명',
        subheadline: data.productDescription || '',
        ctaText: '지금 시작하기',
        visualDescription: '',
      },
      features: {
        title: '주요 특징',
        items: (data.features || []).map((f, i) => ({
          title: f,
          description: '',
          iconSuggestion: ['star', 'check', 'lightning', 'shield'][i % 4],
        })),
      },
      benefits: {
        title: '얻을 수 있는 가치',
        items: [],
      },
      socialProof: {
        reviews: [],
        stats: [],
      },
      faq: {
        items: [],
      },
      cta: {
        headline: '지금 바로 시작하세요',
        description: '더 이상 망설이지 마세요',
        buttonText: '시작하기 →',
      },
    },
    mediaPrompts: {
      heroImage: generateImagePrompt(data, 'hero'),
      heroVideo: data.includeVideo ? generateVideoPrompt(data) : undefined,
      featureImages: [],
    },
    suggestedSections: data.selectedSections || ['hero', 'features', 'cta'],
  };
}
