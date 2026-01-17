// ============================================
// VividPage AI - Prompt Enhancement API
// 개떡같이 말해도 찰떡같이 알아듣는 프롬프트 최적화
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, mediaType = 'video', duration = 5 } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'prompt is required' },
        { status: 400 }
      );
    }

    console.log('[prompt/enhance] Original prompt:', prompt);

    const systemPrompt = `당신은 AI 영상/이미지 생성 프롬프트 전문가입니다.
사용자가 한국어로 대충 설명해도, Kling AI에 최적화된 영어 프롬프트로 변환합니다.

**Kling AI 프롬프트 작성 규칙:**
1. 영어로 작성 (Kling AI는 영어 프롬프트에 최적화됨)
2. 구체적인 시각적 디테일 포함 (조명, 색상, 분위기, 카메라 앵글)
3. 영상의 경우 동작/모션 설명 포함 (slow motion, cinematic movement, smooth pan)
4. 품질 키워드 포함: "cinematic, professional, 8K, high quality, detailed"
5. 300자 이내로 간결하게
6. 부정 프롬프트도 생성 (피해야 할 요소)

**좋은 프롬프트 예시:**
- "Cinematic shot of a glowing crystal ball revealing fortune, mystical purple fog swirling around, golden particles floating, dramatic rim lighting, slow zoom in, ethereal atmosphere, 8K quality"
- "Professional product video of luxury watch rotating on black velvet, soft studio lighting with golden reflections, smooth 360 rotation, high-end commercial style, 4K cinematic"`;

    const userMessage = `다음 설명을 Kling AI ${mediaType === 'video' ? `${duration}초 영상` : '이미지'} 생성에 최적화된 프롬프트로 변환해주세요:

"${prompt}"

JSON 형식으로 응답:
{
  "enhancedPrompt": "최적화된 영어 프롬프트",
  "negativePrompt": "피해야 할 요소들 (영어)",
  "explanation": "어떻게 개선했는지 한국어로 간단히 설명"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Parse JSON response
    let result;
    try {
      const jsonContent = content.replace(/```json\n?|\n?```/g, '').trim();
      result = JSON.parse(jsonContent);
    } catch {
      // If JSON parsing fails, use the content as-is
      result = {
        enhancedPrompt: content,
        negativePrompt: 'blurry, low quality, distorted, amateur, watermark, text overlay',
        explanation: '프롬프트가 개선되었습니다.',
      };
    }

    console.log('[prompt/enhance] Enhanced prompt:', result.enhancedPrompt);

    return NextResponse.json({
      success: true,
      original: prompt,
      enhanced: result.enhancedPrompt,
      negativePrompt: result.negativePrompt,
      explanation: result.explanation,
    });
  } catch (error) {
    console.error('[prompt/enhance] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to enhance prompt' },
      { status: 500 }
    );
  }
}
