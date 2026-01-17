// ============================================
// VividPage AI - Chat API Route
// AI 기반 페이지 수정 및 대화 처리
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { GeneratePageRequest, PageAction } from '@/types/chat';
import type { Section, EditorComponent } from '@/types/editor';
import { v4 as uuidv4 } from 'uuid';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, productInfo, currentSections, conversationHistory, selectedComponent } = body as GeneratePageRequest & {
      selectedComponent?: { sectionIndex: number; componentIndex?: number } | null;
    };

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // 현재 섹션이 있으면 수정 모드로 처리
    if (currentSections && currentSections.length > 0) {
      return handleEditRequest(message, currentSections as Section[], productInfo, conversationHistory || [], selectedComponent);
    }

    // 섹션이 없으면 일반 응답
    return NextResponse.json({
      message: '안녕하세요! 상세페이지를 만들어드릴게요.\n\n어떤 제품/서비스의 페이지를 만들까요? 자세히 설명해주시면 더 좋은 결과물을 만들 수 있어요!',
      actions: [],
      suggestedFollowUps: ['상세페이지 만들어줘', 'AI 운세 서비스 페이지'],
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

// ============================================
// AI 기반 수정 요청 처리
// ============================================

async function handleEditRequest(
  userMessage: string,
  currentSections: Section[],
  productInfo: unknown,
  conversationHistory: { role: string; content: string }[],
  selectedComponent?: { sectionIndex: number; componentIndex?: number } | null
) {
  try {
    // 현재 페이지 구조를 AI가 이해할 수 있는 형태로 변환
    const pageStructure = currentSections.map((section, index) => ({
      index,
      id: section.id,
      type: section.type,
      name: section.name,
      components: section.components.map((comp, compIndex) => ({
        index: compIndex,
        id: comp.id,
        type: comp.type,
        content: getComponentContent(comp),
      })),
    }));

    // 선택된 컴포넌트 정보 문자열 생성
    let selectedInfo = '';
    if (selectedComponent) {
      const section = currentSections[selectedComponent.sectionIndex];
      if (section) {
        if (selectedComponent.componentIndex !== undefined) {
          const comp = section.components[selectedComponent.componentIndex];
          if (comp) {
            selectedInfo = `\n\n🎯 **현재 선택된 요소:**
- 섹션: ${selectedComponent.sectionIndex} (${section.name})
- 컴포넌트: ${selectedComponent.componentIndex} (${comp.type})
- 현재 내용: "${getComponentContent(comp)}"

사용자가 특정 요소를 선택했으므로, 수정 요청은 이 컴포넌트에 적용해야 합니다.`;
          }
        } else {
          selectedInfo = `\n\n🎯 **현재 선택된 섹션:**
- 섹션 인덱스: ${selectedComponent.sectionIndex}
- 섹션 이름: ${section.name}

사용자가 특정 섹션을 선택했으므로, 수정 요청은 이 섹션에 적용해야 합니다.`;
        }
      }
    }

    // AI에게 수정 요청 분석 요청
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `당신은 상세페이지 편집 AI 어시스턴트입니다. 사용자의 수정 요청을 분석하고 구체적인 변경 사항을 JSON으로 반환합니다.

현재 페이지 구조:
${JSON.stringify(pageStructure, null, 2)}${selectedInfo}

사용자의 요청을 분석하여 다음 형식으로 응답하세요:

{
  "understood": true/false,
  "summary": "사용자 요청 요약 (한국어)",
  "changes": [
    {
      "type": "update_text" | "update_style" | "add_section" | "remove_section" | "add_component" | "generate_image" | "generate_video" | "image_to_video",
      "sectionIndex": 섹션 인덱스 (해당하는 경우),
      "componentIndex": 컴포넌트 인덱스 (해당하는 경우),
      "field": "content" | "style" | null,
      "newValue": 새로운 값 (텍스트, 스타일, 또는 생성 파라미터 객체),
      "description": "변경 설명"
    }
  ],
  "responseMessage": "사용자에게 보여줄 응답 메시지 (한국어, 친근한 톤)"
}

스타일 변경 예시:
- "빨간색으로 바꿔줘" → { "type": "update_style", "field": "style", "newValue": { "color": "#ef4444" } }
- "폰트 크게" → { "type": "update_style", "field": "style", "newValue": { "fontSize": "24px" } }
- "배경 어둡게" → { "type": "update_style", "field": "style", "newValue": { "backgroundColor": "#1a1a2e" } }
- "중앙 정렬" → { "type": "update_style", "field": "style", "newValue": { "textAlign": "center", "margin": "0 auto", "display": "block" } }
- "왼쪽 정렬" → { "type": "update_style", "field": "style", "newValue": { "textAlign": "left" } }
- "크기 줄여줘" → { "type": "update_style", "field": "style", "newValue": { "width": "80%", "maxWidth": "400px" } }
- "굵게" → { "type": "update_style", "field": "style", "newValue": { "fontWeight": "700" } }
- "여백 늘려줘" → { "type": "update_style", "field": "style", "newValue": { "padding": "32px", "margin": "24px 0" } }

텍스트 변경 예시:
- "헤드라인을 '새로운 시작'으로 바꿔" → { "type": "update_text", "field": "content", "newValue": "새로운 시작" }
- "텍스트를 '...'로 변경" → { "type": "update_text", "field": "content", "newValue": "..." }

섹션 추가 예시:
- "리뷰 섹션 추가해줘" → { "type": "add_section", "newValue": { "type": "reviews", "name": "고객 후기" } }

**🎬 Kling AI 이미지/영상 생성 (중요!):**
사용자가 이미지나 영상 생성/수정을 요청하면 반드시 다음 타입을 사용하세요:

이미지 생성 예시:
- "이 이미지를 더 멋지게 만들어줘" → { "type": "generate_image", "sectionIndex": 0, "componentIndex": 0, "newValue": { "prompt": "사용자 요청에 맞는 영어 프롬프트", "aspectRatio": "16:9" }, "description": "AI 이미지 생성" }
- "횃불과 남자 이미지 생성해줘" → { "type": "generate_image", "newValue": { "prompt": "A dramatic scene of a man holding a torch in darkness, cinematic lighting, epic atmosphere", "aspectRatio": "16:9" }, "description": "횃불과 남자 이미지 생성" }

영상 생성 예시 (텍스트→영상):
- "애니메이션으로 만들어줘" → { "type": "generate_video", "sectionIndex": 0, "componentIndex": 0, "newValue": { "prompt": "사용자 요청에 맞는 영어 프롬프트", "duration": "5", "mode": "std" }, "description": "AI 영상 생성" }
- "횃불이 타오르는 영상 만들어줘" → { "type": "generate_video", "newValue": { "prompt": "A torch burning with dancing flames in the wind, dramatic cinematic", "duration": "5", "mode": "std" }, "description": "횃불 영상 생성" }

이미지→영상 변환 예시:
- "이 이미지로 영상 만들어줘" → { "type": "image_to_video", "sectionIndex": 0, "componentIndex": 0, "newValue": { "prompt": "이미지에서 영상으로 변환할 때의 모션 설명 (영어)", "duration": "5", "mode": "std" }, "description": "이미지를 영상으로 변환" }
- "[image 수정] 애니메이션으로" → { "type": "image_to_video", "sectionIndex": 해당 이미지 섹션, "componentIndex": 해당 이미지 인덱스, "newValue": { "prompt": "Subtle animation with gentle movement, cinematic", "duration": "5" }, "description": "이미지를 애니메이션으로 변환" }

**프롬프트 작성 규칙:**
1. 항상 영어로 작성
2. 구체적이고 시각적인 묘사 포함
3. "cinematic", "dramatic", "professional" 등 품질 키워드 추가
4. 원하는 분위기나 스타일 명시

이해하지 못했을 경우:
{ "understood": false, "responseMessage": "죄송해요, 요청을 정확히 이해하지 못했어요. 조금 더 구체적으로 말씀해주시겠어요?", "changes": [] }`,
        },
        ...conversationHistory.slice(-5).map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user',
          content: userMessage,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    const aiResponse = JSON.parse(content);

    if (!aiResponse.understood || aiResponse.changes.length === 0) {
      return NextResponse.json({
        message: aiResponse.responseMessage || '요청을 이해하지 못했어요. 조금 더 구체적으로 말씀해주시겠어요?\n\n예시:\n• "첫 번째 섹션 헤드라인을 \'새로운 시작\'으로 바꿔줘"\n• "배경색을 어두운 파란색으로 변경해줘"\n• "리뷰 섹션 추가해줘"',
        actions: [],
        suggestedFollowUps: ['헤드라인 바꿔줘', '색상 변경해줘', '섹션 추가해줘'],
      });
    }

    // 변경 사항을 적용 - Deep copy를 사용하여 변경 보장
    const actions: PageAction[] = [];
    const modifiedSections: Section[] = JSON.parse(JSON.stringify(currentSections));

    console.log('[Chat API] AI Response changes:', JSON.stringify(aiResponse.changes, null, 2));

    for (const change of aiResponse.changes) {
      console.log('[Chat API] Processing change:', change.type, 'sectionIndex:', change.sectionIndex, 'componentIndex:', change.componentIndex);

      switch (change.type) {
        case 'update_text': {
          const sectionIdx = change.sectionIndex ?? selectedComponent?.sectionIndex;
          const componentIdx = change.componentIndex ?? selectedComponent?.componentIndex;

          if (sectionIdx !== undefined && componentIdx !== undefined) {
            const section = modifiedSections[sectionIdx];
            if (section && section.components[componentIdx]) {
              const component = section.components[componentIdx] as EditorComponent & { content?: string };
              if ('content' in component) {
                console.log('[Chat API] Updating text from:', component.content, 'to:', change.newValue);
                component.content = change.newValue;
              }
            }
          }
          break;
        }

        case 'update_style': {
          const sectionIdx = change.sectionIndex ?? selectedComponent?.sectionIndex;

          if (sectionIdx !== undefined) {
            const section = modifiedSections[sectionIdx];
            if (section) {
              const componentIdx = change.componentIndex ?? selectedComponent?.componentIndex;

              if (componentIdx !== undefined && section.components[componentIdx]) {
                // 컴포넌트 스타일 변경
                console.log('[Chat API] Updating component style:', componentIdx, 'with:', change.newValue);
                section.components[componentIdx] = {
                  ...section.components[componentIdx],
                  style: {
                    ...section.components[componentIdx].style,
                    ...change.newValue,
                  },
                };
              } else {
                // 섹션 스타일 변경
                console.log('[Chat API] Updating section style:', sectionIdx, 'with:', change.newValue);
                section.style = {
                  ...section.style,
                  ...change.newValue,
                };
              }
            }
          } else {
            // 전체 페이지 스타일 변경 (모든 섹션에 적용)
            modifiedSections.forEach((section, idx) => {
              console.log('[Chat API] Updating all sections style:', idx, 'with:', change.newValue);
              section.style = {
                ...section.style,
                ...change.newValue,
              };
            });
          }
          break;
        }

        case 'add_section': {
          const newSection = createNewSection(change.newValue?.type || 'custom', change.newValue?.name);
          newSection.order = modifiedSections.length;
          modifiedSections.push(newSection);
          console.log('[Chat API] Added new section:', newSection.name);
          break;
        }

        case 'remove_section': {
          if (change.sectionIndex !== undefined && modifiedSections[change.sectionIndex]) {
            console.log('[Chat API] Removing section:', change.sectionIndex);
            modifiedSections.splice(change.sectionIndex, 1);
            // order 재정렬
            modifiedSections.forEach((s, i) => s.order = i);
          }
          break;
        }

        case 'generate_image': {
          // Kling AI 이미지 생성 요청
          const params = change.newValue as { prompt: string; aspectRatio?: string; negativePrompt?: string };
          console.log('[Chat API] Generate image request:', params);

          actions.push({
            type: 'generate_image',
            description: change.description || 'AI 이미지 생성',
            data: {
              prompt: params.prompt,
              aspectRatio: params.aspectRatio || '16:9',
              negativePrompt: params.negativePrompt,
              sectionIndex: change.sectionIndex,
              componentIndex: change.componentIndex,
            },
          });
          break;
        }

        case 'generate_video': {
          // Kling AI 텍스트→영상 생성 요청
          const params = change.newValue as { prompt: string; duration?: string; mode?: string; aspectRatio?: string };
          console.log('[Chat API] Generate video request:', params);

          actions.push({
            type: 'generate_video',
            description: change.description || 'AI 영상 생성',
            data: {
              prompt: params.prompt,
              duration: params.duration || '5',
              mode: params.mode || 'std',
              aspectRatio: params.aspectRatio || '16:9',
              sectionIndex: change.sectionIndex,
              componentIndex: change.componentIndex,
            },
          });
          break;
        }

        case 'image_to_video': {
          // Kling AI 이미지→영상 변환 요청
          const params = change.newValue as { prompt: string; duration?: string; mode?: string };
          const sectionIdx = change.sectionIndex ?? selectedComponent?.sectionIndex;
          const componentIdx = change.componentIndex ?? selectedComponent?.componentIndex;

          let sourceImageUrl = null;
          if (sectionIdx !== undefined && componentIdx !== undefined) {
            const section = modifiedSections[sectionIdx];
            if (section && section.components[componentIdx]) {
              const comp = section.components[componentIdx] as { src?: string };
              sourceImageUrl = comp.src;
            }
          }

          console.log('[Chat API] Image to video request:', params, 'source:', sourceImageUrl);

          actions.push({
            type: 'image_to_video',
            description: change.description || '이미지→영상 변환',
            data: {
              prompt: params.prompt,
              duration: params.duration || '5',
              mode: params.mode || 'std',
              sourceImageUrl,
              sectionIndex: sectionIdx,
              componentIndex: componentIdx,
            },
          });
          break;
        }
      }
    }

    // Kling AI 생성 요청이 있으면 별도 응답 반환
    const generationActions = actions.filter(a =>
      ['generate_image', 'generate_video', 'image_to_video'].includes(a.type)
    );

    if (generationActions.length > 0) {
      return NextResponse.json({
        message: aiResponse.responseMessage || '🎬 AI 생성을 시작합니다! 잠시만 기다려주세요...',
        actions: generationActions,
        isGenerating: true,
        suggestedFollowUps: ['진행 상황 확인', '다른 스타일로 다시 생성'],
      });
    }

    // 변경된 섹션을 액션으로 반환
    actions.push({
      type: 'add_section',
      description: aiResponse.summary || '페이지 수정',
      data: {
        sections: modifiedSections,
        productInfo,
      },
    });

    return NextResponse.json({
      message: aiResponse.responseMessage || '수정을 완료했어요! 오른쪽 미리보기에서 확인해보세요.',
      actions,
      suggestedFollowUps: ['다른 수정이 필요해요', '색상 변경해줘', '섹션 추가해줘'],
    });

  } catch (error) {
    console.error('Edit request error:', error);
    return NextResponse.json({
      message: '수정 중 오류가 발생했어요. 다시 시도해주세요.',
      actions: [],
      suggestedFollowUps: [],
    });
  }
}

// ============================================
// Helper Functions
// ============================================

function getComponentContent(component: EditorComponent): string {
  switch (component.type) {
    case 'heading':
    case 'text':
    case 'button':
      return (component as { content: string }).content || '';
    case 'image':
      return (component as { alt: string }).alt || '[이미지]';
    case 'video':
      return '[비디오]';
    default:
      return '';
  }
}

function createNewSection(type: string, name?: string): Section {
  const sectionConfigs: Record<string, { name: string; components: EditorComponent[] }> = {
    hero: {
      name: '히어로 섹션',
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 1,
          content: '메인 헤드라인',
          style: { fontSize: '48px', fontWeight: '700', textAlign: 'center' },
        } as EditorComponent,
        {
          id: uuidv4(),
          type: 'text',
          content: '서브 설명을 입력하세요',
          style: { fontSize: '18px', textAlign: 'center', color: '#666' },
        } as EditorComponent,
      ],
    },
    features: {
      name: '특징 섹션',
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '주요 특징',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        } as EditorComponent,
      ],
    },
    reviews: {
      name: '고객 후기',
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '💬 고객 후기',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        } as EditorComponent,
        {
          id: uuidv4(),
          type: 'text',
          content: '"정말 좋은 서비스입니다!"\n\n— 만족한 고객',
          style: { fontSize: '18px', textAlign: 'center', fontStyle: 'italic', padding: '32px', backgroundColor: '#f8f9fa', borderRadius: '16px' },
        } as EditorComponent,
      ],
    },
    faq: {
      name: 'FAQ 섹션',
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '❓ 자주 묻는 질문',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', marginBottom: '48px' },
        } as EditorComponent,
        {
          id: uuidv4(),
          type: 'text',
          content: 'Q. 질문이 무엇인가요?\n\nA. 답변을 입력하세요.',
          style: { fontSize: '16px', padding: '24px', backgroundColor: '#f8f9fa', borderRadius: '12px' },
        } as EditorComponent,
      ],
    },
    cta: {
      name: 'CTA 섹션',
      components: [
        {
          id: uuidv4(),
          type: 'heading',
          level: 2,
          content: '지금 시작하세요',
          style: { fontSize: '36px', fontWeight: '700', textAlign: 'center', color: '#ffffff' },
        } as EditorComponent,
        {
          id: uuidv4(),
          type: 'button',
          content: '시작하기 →',
          variant: 'secondary',
          size: 'lg',
          style: { margin: '24px auto', backgroundColor: '#ffffff', color: '#3b82f6' },
        } as EditorComponent,
      ],
    },
    custom: {
      name: '커스텀 섹션',
      components: [
        {
          id: uuidv4(),
          type: 'text',
          content: '내용을 입력하세요',
          style: { fontSize: '16px', textAlign: 'center' },
        } as EditorComponent,
      ],
    },
  };

  const config = sectionConfigs[type] || sectionConfigs.custom;

  return {
    id: uuidv4(),
    type: type as Section['type'],
    name: name || config.name,
    order: 0,
    isLocked: false,
    style: {
      padding: '80px 24px',
      backgroundColor: type === 'cta' ? '#3b82f6' : '#ffffff',
    },
    components: config.components,
  };
}
