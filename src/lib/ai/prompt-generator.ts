// ============================================
// VividPage AI - Media Prompt Generator
// AI 분석 결과를 기반으로 이미지/비디오 프롬프트 생성
// ============================================

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ============================================
// Types
// ============================================

export interface MediaPromptRequest {
  productName: string;
  productDescription: string;
  mood: string;
  visualStyle: string;
  targetSection: 'hero' | 'feature' | 'gallery' | 'background' | 'cta';
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:3';
  mediaType: 'image' | 'video';
  customContext?: string;
}

export interface GeneratedPrompt {
  mainPrompt: string;
  negativePrompt: string;
  styleKeywords: string[];
  suggestedSettings: {
    cfgScale: number;
    duration?: number;
    cameraMotion?: string;
  };
}

// ============================================
// Mood-based Style Mappings
// ============================================

const MOOD_STYLES: Record<string, {
  lighting: string;
  atmosphere: string;
  colorPalette: string;
  textures: string;
}> = {
  mystical: {
    lighting: 'ethereal glow, dramatic rim lighting, starlight, moonlight ambiance',
    atmosphere: 'mysterious fog, cosmic dust particles, magical aura',
    colorPalette: 'deep purple, midnight blue, gold accents, starry blacks',
    textures: 'celestial patterns, constellation maps, ancient symbols',
  },
  luxury: {
    lighting: 'soft studio lighting, golden hour warmth, elegant shadows',
    atmosphere: 'refined elegance, sophisticated ambiance, exclusive feel',
    colorPalette: 'rich gold, deep black, champagne, marble white',
    textures: 'velvet, silk, brushed metal, polished surfaces',
  },
  modern: {
    lighting: 'clean bright lighting, soft shadows, professional studio',
    atmosphere: 'minimalist, contemporary, sleek and polished',
    colorPalette: 'crisp white, cool gray, accent blue, subtle gradients',
    textures: 'smooth surfaces, glass, matte finishes, clean lines',
  },
  warm: {
    lighting: 'warm natural light, soft diffused glow, sunset tones',
    atmosphere: 'cozy, inviting, comfortable, homey feel',
    colorPalette: 'warm beige, soft orange, cream, natural wood tones',
    textures: 'natural materials, soft fabrics, organic patterns',
  },
  playful: {
    lighting: 'vibrant colorful lighting, fun dynamic shadows',
    atmosphere: 'energetic, youthful, exciting, dynamic',
    colorPalette: 'bright colors, neon accents, pastel pops, gradients',
    textures: 'glossy, bouncy, soft edges, rounded shapes',
  },
  professional: {
    lighting: 'balanced corporate lighting, clean shadows, professional',
    atmosphere: 'trustworthy, reliable, corporate, established',
    colorPalette: 'navy blue, professional gray, white, subtle accents',
    textures: 'clean surfaces, sharp lines, professional finish',
  },
};

// ============================================
// Section-specific Compositions
// ============================================

const SECTION_COMPOSITIONS: Record<string, {
  imageComposition: string;
  videoMotion: string;
  focusArea: string;
}> = {
  hero: {
    imageComposition: 'centered subject, expansive background, rule of thirds, dramatic scale',
    videoMotion: 'slow zoom in, subtle parallax, cinematic reveal',
    focusArea: 'product or key visual element prominently displayed',
  },
  feature: {
    imageComposition: 'clean product shot, detail focus, informative angle',
    videoMotion: 'smooth rotation, detail reveal, feature highlight',
    focusArea: 'specific feature or benefit being showcased',
  },
  gallery: {
    imageComposition: 'lifestyle context, product in use, environmental shot',
    videoMotion: 'tracking shot, lifestyle moment, user experience',
    focusArea: 'product integrated into real-life scenario',
  },
  background: {
    imageComposition: 'abstract, atmospheric, non-distracting, subtle depth',
    videoMotion: 'very slow movement, ambient motion, seamless loop',
    focusArea: 'mood and atmosphere without competing with content',
  },
  cta: {
    imageComposition: 'impactful, action-oriented, urgency-inducing',
    videoMotion: 'dynamic energy, call to action emphasis',
    focusArea: 'emotional trigger, desire creation',
  },
};

// ============================================
// Generate Optimized Prompt
// ============================================

export async function generateMediaPrompt(
  request: MediaPromptRequest
): Promise<GeneratedPrompt> {
  const moodStyle = MOOD_STYLES[request.mood] || MOOD_STYLES.modern;
  const sectionComp = SECTION_COMPOSITIONS[request.targetSection] || SECTION_COMPOSITIONS.hero;

  // Build context for AI
  const promptContext = `
Product: ${request.productName}
Description: ${request.productDescription}
Visual Style: ${request.visualStyle}
Mood: ${request.mood}
Section: ${request.targetSection}
Media Type: ${request.mediaType}
Aspect Ratio: ${request.aspectRatio}
${request.customContext ? `Additional Context: ${request.customContext}` : ''}

Style References:
- Lighting: ${moodStyle.lighting}
- Atmosphere: ${moodStyle.atmosphere}
- Colors: ${moodStyle.colorPalette}
- Textures: ${moodStyle.textures}

Composition:
- ${request.mediaType === 'image' ? sectionComp.imageComposition : sectionComp.videoMotion}
- Focus: ${sectionComp.focusArea}
`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are an expert at creating prompts for AI image and video generation (like DALL-E, Midjourney, Kling AI).

Your task is to generate highly effective prompts that will produce stunning commercial visuals.

Rules:
1. Always write prompts in English
2. Be specific and descriptive
3. Include technical photography/cinematography terms
4. Mention lighting, composition, and mood
5. For videos, include motion and camera directions
6. Keep prompts under 500 characters for optimal results
7. Include quality boosters like "8k", "professional", "cinematic"

Respond only with valid JSON.`,
      },
      {
        role: 'user',
        content: `Generate an optimized ${request.mediaType} generation prompt for the following:

${promptContext}

Respond in JSON format:
{
  "mainPrompt": "detailed generation prompt in English",
  "negativePrompt": "things to avoid in the generation",
  "styleKeywords": ["keyword1", "keyword2", ...],
  "suggestedSettings": {
    "cfgScale": 0.5-1.0,
    "duration": 5 or 10 (for video only),
    "cameraMotion": "camera direction for video"
  }
}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from prompt generator');
  }

  try {
    const jsonContent = content.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(jsonContent);
  } catch {
    // Fallback to rule-based generation
    return generateFallbackPrompt(request, moodStyle, sectionComp);
  }
}

// ============================================
// Fallback Rule-based Prompt Generation
// ============================================

function generateFallbackPrompt(
  request: MediaPromptRequest,
  moodStyle: typeof MOOD_STYLES[keyof typeof MOOD_STYLES],
  sectionComp: typeof SECTION_COMPOSITIONS[keyof typeof SECTION_COMPOSITIONS]
): GeneratedPrompt {
  const basePrompt = request.mediaType === 'image'
    ? `Professional commercial photography of ${request.productName}, ${request.productDescription}`
    : `Cinematic video of ${request.productName}, ${request.productDescription}`;

  const stylePrompt = `${moodStyle.lighting}, ${moodStyle.atmosphere}, ${moodStyle.colorPalette}`;
  const compositionPrompt = request.mediaType === 'image'
    ? sectionComp.imageComposition
    : sectionComp.videoMotion;

  const mainPrompt = `${basePrompt}, ${stylePrompt}, ${compositionPrompt}, ${request.visualStyle}, high quality, 8k resolution, professional lighting, commercial advertisement style`;

  return {
    mainPrompt,
    negativePrompt: 'blurry, low quality, distorted, amateur, watermark, text, logo, ugly, deformed',
    styleKeywords: [request.mood, 'professional', 'commercial', 'high-end'],
    suggestedSettings: {
      cfgScale: 0.7,
      duration: request.mediaType === 'video' ? 5 : undefined,
      cameraMotion: request.mediaType === 'video' ? sectionComp.videoMotion : undefined,
    },
  };
}

// ============================================
// Generate Multiple Prompts for Sections
// ============================================

export interface SectionMediaPrompts {
  hero: {
    image: GeneratedPrompt;
    video?: GeneratedPrompt;
  };
  features: GeneratedPrompt[];
  gallery: GeneratedPrompt[];
  background?: GeneratedPrompt;
  cta: GeneratedPrompt;
}

export async function generateAllSectionPrompts(
  productInfo: {
    name: string;
    description: string;
    mood: string;
    visualStyle: string;
    featureCount: number;
    galleryCount: number;
    includeVideo: boolean;
  }
): Promise<SectionMediaPrompts> {
  const baseRequest = {
    productName: productInfo.name,
    productDescription: productInfo.description,
    mood: productInfo.mood,
    visualStyle: productInfo.visualStyle,
  };

  // Generate prompts in parallel for efficiency
  const [heroImage, heroVideo, ctaPrompt, backgroundPrompt] = await Promise.all([
    generateMediaPrompt({
      ...baseRequest,
      targetSection: 'hero',
      aspectRatio: '16:9',
      mediaType: 'image',
    }),
    productInfo.includeVideo
      ? generateMediaPrompt({
          ...baseRequest,
          targetSection: 'hero',
          aspectRatio: '16:9',
          mediaType: 'video',
        })
      : Promise.resolve(undefined),
    generateMediaPrompt({
      ...baseRequest,
      targetSection: 'cta',
      aspectRatio: '16:9',
      mediaType: 'image',
    }),
    generateMediaPrompt({
      ...baseRequest,
      targetSection: 'background',
      aspectRatio: '16:9',
      mediaType: 'image',
    }),
  ]);

  // Generate feature prompts
  const featurePrompts = await Promise.all(
    Array.from({ length: productInfo.featureCount }, (_, i) =>
      generateMediaPrompt({
        ...baseRequest,
        targetSection: 'feature',
        aspectRatio: '1:1',
        mediaType: 'image',
        customContext: `Feature image ${i + 1} of ${productInfo.featureCount}`,
      })
    )
  );

  // Generate gallery prompts
  const galleryPrompts = await Promise.all(
    Array.from({ length: productInfo.galleryCount }, (_, i) =>
      generateMediaPrompt({
        ...baseRequest,
        targetSection: 'gallery',
        aspectRatio: '4:3',
        mediaType: 'image',
        customContext: `Gallery image ${i + 1} showing product in lifestyle context`,
      })
    )
  );

  return {
    hero: {
      image: heroImage,
      video: heroVideo,
    },
    features: featurePrompts,
    gallery: galleryPrompts,
    background: backgroundPrompt,
    cta: ctaPrompt,
  };
}

// ============================================
// Enhance User Prompt
// ============================================

export async function enhancePrompt(
  userPrompt: string,
  context?: {
    mood?: string;
    style?: string;
    mediaType?: 'image' | 'video';
  }
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You enhance user prompts for AI image/video generation. Make them more detailed and effective while preserving the original intent. Always respond in English. Keep the enhanced prompt under 400 characters.`,
      },
      {
        role: 'user',
        content: `Enhance this prompt for ${context?.mediaType || 'image'} generation:
"${userPrompt}"

${context?.mood ? `Mood: ${context.mood}` : ''}
${context?.style ? `Style: ${context.style}` : ''}

Respond with only the enhanced prompt, no explanations.`,
      },
    ],
    temperature: 0.6,
    max_tokens: 200,
  });

  return response.choices[0]?.message?.content || userPrompt;
}
