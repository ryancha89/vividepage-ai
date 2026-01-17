'use client';

// ============================================
// VividPage AI - Enhanced Chat Interface
// 스텝 바이 스텝 + 빠른 생성 모드 지원
// ============================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Loader2,
  Sparkles,
  User,
  Bot,
  ChevronLeft,
  ChevronRight,
  Check,
  Edit3,
  RotateCcw,
  Eye,
  Zap,
  MessageSquare,
  Wand2,
  MousePointer,
  X,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useChatStore } from '@/store/chat-store';
import { useEditorStore } from '@/store/editor-store';
import type { ChatMessage, PageAction, StepOption } from '@/types/chat';
import type { Section } from '@/types/editor';
import {
  processStepInput,
  goBackStep,
  getInitialGreeting,
  isInGuidedMode,
} from '@/lib/ai/conversation-flow';
import { useKlingGeneration } from '@/lib/kling-ai/hooks';
import { GenerationProgress } from '@/components/ui/GenerationProgress';

type ChatMode = 'quick' | 'guided';

interface ChatInterfaceProps {
  onActionsGenerated?: (actions: PageAction[]) => void;
}

export function ChatInterface({ onActionsGenerated }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [showDataPreview, setShowDataPreview] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>('quick');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    isProcessing,
    productInfo,
    conversationState,
    isGuidedMode,
    addMessage,
    updateMessage,
    setProcessing,
    setProductInfo,
    setConversationState,
    setGuidedMode,
    resetConversation,
  } = useChatStore();

  const {
    sections,
    addSection,
    setProject,
    selectedSectionId,
    selectedComponentIds,
    selectComponent,
    clearSelection,
    updateComponent,
  } = useEditorStore();

  // Kling AI generation hook
  const {
    generate: generateWithKling,
    isGenerating: isKlingGenerating,
    currentTask: klingCurrentTask,
    progressInfo: klingProgressInfo,
    error: klingError,
  } = useKlingGeneration();

  // 선택된 컴포넌트 정보 가져오기
  const getSelectedComponentInfo = useCallback(() => {
    if (!selectedSectionId) return null;
    const sectionIndex = sections.findIndex(s => s.id === selectedSectionId);
    const section = sections[sectionIndex];
    if (!section) return null;

    if (selectedComponentIds.length > 0) {
      // Multiple components selected
      const selectedComponents = selectedComponentIds.map(id => {
        const componentIndex = section.components.findIndex(c => c.id === id);
        const component = section.components[componentIndex];
        if (!component) return null;
        const content = 'content' in component ? (component as { content: string }).content : '';
        return {
          componentId: id,
          componentIndex,
          componentType: component.type,
          content: content.slice(0, 30),
        };
      }).filter(Boolean);

      if (selectedComponents.length === 1) {
        const comp = selectedComponents[0]!;
        return {
          sectionId: selectedSectionId,
          sectionIndex,
          sectionName: section.name,
          componentId: comp.componentId,
          componentIndex: comp.componentIndex,
          componentType: comp.componentType,
          content: comp.content,
        };
      } else if (selectedComponents.length > 1) {
        return {
          sectionId: selectedSectionId,
          sectionIndex,
          sectionName: section.name,
          multiSelect: true,
          components: selectedComponents,
          count: selectedComponents.length,
        };
      }
    }

    return {
      sectionId: selectedSectionId,
      sectionIndex,
      sectionName: section.name,
    };
  }, [selectedSectionId, selectedComponentIds, sections]);

  const selectedComponentInfo = getSelectedComponentInfo();

  // Track hydration state
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    // Wait for Zustand to rehydrate from localStorage
    const unsubscribe = useChatStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });
    // If already hydrated (no localStorage data)
    if (useChatStore.persist.hasHydrated()) {
      setHasHydrated(true);
    }
    return () => unsubscribe();
  }, []);

  // Initialize based on mode (only after hydration)
  useEffect(() => {
    if (!hasHydrated) return;

    if (messages.length === 0) {
      if (chatMode === 'guided') {
        const greeting = getInitialGreeting();
        addMessage({
          role: 'assistant',
          content: greeting.message,
          stepId: greeting.currentStep,
          options: greeting.options,
          inputType: greeting.inputType,
          progress: greeting.progress,
        });
        setGuidedMode(true);
      } else {
        addMessage({
          role: 'assistant',
          content: `안녕하세요! 👋 **빠른 생성 모드**입니다.

만들고 싶은 상세페이지에 대해 자유롭게 설명해주세요.

**예시:**
"AI 운세 서비스 상세페이지 만들어줘. 타겟은 30-40대 직장인이고, 신비로운 분위기로 해줘. 주요 특징은 AI 기반 정확도 95%, 24시간 상담 가능, 10년 경력 전문가 검수야."

한 번에 모든 정보를 입력하면 AI가 분석해서 페이지를 생성합니다!`,
        });
        setGuidedMode(false);
      }
    }
  }, [hasHydrated, messages.length, chatMode, addMessage, setGuidedMode]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Apply actions to the editor
  const applyActions = useCallback(
    async (actions: PageAction[]) => {
      for (const action of actions) {
        switch (action.type) {
          case 'add_section': {
            const data = action.data as { sections?: Section[]; section?: Section; productInfo?: unknown };
            if (data.sections) {
              const newSections = data.sections as Section[];
              setProject('new-project', productInfo?.name || 'New Project', newSections, useEditorStore.getState().theme);
              if (data.productInfo) {
                setProductInfo(data.productInfo as typeof productInfo);
              }
            } else if (data.section) {
              const section = data.section as Section;
              addSection({
                type: section.type,
                name: section.name,
                components: section.components,
                style: section.style,
                isLocked: section.isLocked,
              });
            }
            break;
          }

          case 'generate_image': {
            // Kling AI 이미지 생성
            const data = action.data as {
              prompt: string;
              aspectRatio?: string;
              negativePrompt?: string;
              sectionIndex?: number;
              componentIndex?: number;
            };
            console.log('[ChatInterface] Generating image with Kling AI:', data);

            addMessage({
              role: 'assistant',
              content: `🎨 **이미지 생성 중...**\n\n프롬프트: "${data.prompt}"`,
            });

            try {
              await generateWithKling(
                {
                  type: 'text-to-image',
                  prompt: data.prompt,
                  negativePrompt: data.negativePrompt,
                  aspectRatio: (data.aspectRatio as '16:9' | '9:16' | '1:1') || '16:9',
                },
                {
                  onComplete: (result) => {
                    addMessage({
                      role: 'assistant',
                      content: `✅ **이미지 생성 완료!**\n\n🔗 URL: ${result.url}`,
                    });

                    // Apply to component if sectionIndex and componentIndex are provided
                    if (data.sectionIndex !== undefined && data.componentIndex !== undefined) {
                      const currentSections = useEditorStore.getState().sections;
                      const section = currentSections[data.sectionIndex];
                      if (section && section.components[data.componentIndex]) {
                        const component = section.components[data.componentIndex];
                        console.log('[ChatInterface] Applying generated image to component:', section.id, component.id);
                        updateComponent(section.id, component.id, {
                          type: 'image',
                          src: result.url,
                        });
                        addMessage({
                          role: 'assistant',
                          content: `✨ 이미지가 컴포넌트에 적용되었습니다!`,
                        });
                      }
                    }
                  },
                  onError: (error) => {
                    addMessage({
                      role: 'assistant',
                      content: `❌ **이미지 생성 실패**\n\n오류: ${error}`,
                    });
                  },
                }
              );
            } catch (error) {
              console.error('[ChatInterface] Image generation error:', error);
              addMessage({
                role: 'assistant',
                content: `❌ 이미지 생성 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
              });
            }
            break;
          }

          case 'generate_video': {
            // Kling AI 텍스트→영상 생성
            const data = action.data as {
              prompt: string;
              duration?: string;
              mode?: string;
              aspectRatio?: string;
              sectionIndex?: number;
              componentIndex?: number;
            };
            console.log('[ChatInterface] Generating video with Kling AI:', data);

            addMessage({
              role: 'assistant',
              content: `🎬 **영상 생성 중...**\n\n프롬프트: "${data.prompt}"\n길이: ${data.duration || '5'}초`,
            });

            try {
              await generateWithKling(
                {
                  type: 'text-to-video',
                  prompt: data.prompt,
                  duration: parseInt(data.duration || '5', 10) as 5 | 10,
                  mode: (data.mode as 'std' | 'pro') || 'std',
                  aspectRatio: (data.aspectRatio as '16:9' | '9:16' | '1:1') || '16:9',
                },
                {
                  onComplete: (result) => {
                    addMessage({
                      role: 'assistant',
                      content: `✅ **영상 생성 완료!**\n\n🔗 URL: ${result.url}\n⏱️ 길이: ${result.duration || '5'}초`,
                    });

                    // Apply to component if sectionIndex and componentIndex are provided
                    if (data.sectionIndex !== undefined && data.componentIndex !== undefined) {
                      const currentSections = useEditorStore.getState().sections;
                      const section = currentSections[data.sectionIndex];
                      if (section && section.components[data.componentIndex]) {
                        const component = section.components[data.componentIndex];
                        console.log('[ChatInterface] Applying generated video to component:', section.id, component.id);
                        updateComponent(section.id, component.id, {
                          type: 'video',
                          src: result.url,
                          autoPlay: true,
                          loop: true,
                          muted: true,
                        });
                        addMessage({
                          role: 'assistant',
                          content: `✨ 영상이 컴포넌트에 적용되었습니다!`,
                        });
                      }
                    }
                  },
                  onError: (error) => {
                    addMessage({
                      role: 'assistant',
                      content: `❌ **영상 생성 실패**\n\n오류: ${error}`,
                    });
                  },
                }
              );
            } catch (error) {
              console.error('[ChatInterface] Video generation error:', error);
              addMessage({
                role: 'assistant',
                content: `❌ 영상 생성 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
              });
            }
            break;
          }

          case 'image_to_video': {
            // Kling AI 이미지→영상 변환
            const data = action.data as {
              prompt: string;
              duration?: string;
              mode?: string;
              sourceImageUrl?: string;
              sectionIndex?: number;
              componentIndex?: number;
            };
            console.log('[ChatInterface] Converting image to video with Kling AI:', data);

            if (!data.sourceImageUrl) {
              addMessage({
                role: 'assistant',
                content: '❌ 변환할 이미지를 찾을 수 없습니다. 이미지 컴포넌트를 선택해주세요.',
              });
              break;
            }

            addMessage({
              role: 'assistant',
              content: `✨ **이미지를 영상으로 변환 중...**\n\n모션: "${data.prompt}"\n길이: ${data.duration || '5'}초`,
            });

            try {
              await generateWithKling(
                {
                  type: 'image-to-video',
                  prompt: data.prompt,
                  sourceImage: data.sourceImageUrl,
                  duration: parseInt(data.duration || '5', 10) as 5 | 10,
                  mode: (data.mode as 'std' | 'pro') || 'std',
                },
                {
                  onComplete: (result) => {
                    addMessage({
                      role: 'assistant',
                      content: `✅ **영상 변환 완료!**\n\n🔗 URL: ${result.url}\n⏱️ 길이: ${result.duration || '5'}초`,
                    });

                    // Apply to component if sectionIndex and componentIndex are provided
                    if (data.sectionIndex !== undefined && data.componentIndex !== undefined) {
                      const currentSections = useEditorStore.getState().sections;
                      const section = currentSections[data.sectionIndex];
                      if (section && section.components[data.componentIndex]) {
                        const component = section.components[data.componentIndex];
                        console.log('[ChatInterface] Applying converted video to component:', section.id, component.id);
                        updateComponent(section.id, component.id, {
                          type: 'video',
                          src: result.url,
                          autoPlay: true,
                          loop: true,
                          muted: true,
                        });
                        addMessage({
                          role: 'assistant',
                          content: `✨ 영상이 컴포넌트에 적용되었습니다!`,
                        });
                      }
                    }
                  },
                  onError: (error) => {
                    addMessage({
                      role: 'assistant',
                      content: `❌ **영상 변환 실패**\n\n오류: ${error}`,
                    });
                  },
                }
              );
            } catch (error) {
              console.error('[ChatInterface] Image to video error:', error);
              addMessage({
                role: 'assistant',
                content: `❌ 영상 변환 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
              });
            }
            break;
          }
        }
      }
      onActionsGenerated?.(actions);
    },
    [addSection, setProject, productInfo, setProductInfo, onActionsGenerated, generateWithKling, addMessage, updateComponent]
  );

  // Handle quick generate mode
  const handleQuickGenerate = useCallback(async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isProcessing) return;

    addMessage({ role: 'user', content: trimmedInput });
    setInput('');
    setProcessing(true);

    const loadingId = addMessage({
      role: 'assistant',
      content: '',
      isLoading: true,
    });

    try {
      // Update to show analysis progress
      updateMessage(loadingId, {
        content: '🔍 입력 내용을 분석하고 있습니다...',
        isLoading: true,
      });

      const response = await fetch('/api/chat/quick-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmedInput }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '페이지 생성 실패');
      }

      updateMessage(loadingId, {
        content: `✅ **${data.message}**

📊 분석 결과:
- 제품명: ${data.analysis?.productName || '알 수 없음'}
- 분위기: ${data.analysis?.mood || '알 수 없음'}
- 생성된 섹션: ${data.analysis?.sectionsCount || 0}개

오른쪽 미리보기에서 결과를 확인하세요!
수정이 필요하면 말씀해주세요.`,
        isLoading: false,
        actions: data.actions,
      });

      if (data.actions) {
        applyActions(data.actions);
      }
    } catch (error) {
      console.error('[Chat] Quick generate error:', error);
      updateMessage(loadingId, {
        content: `❌ ${error instanceof Error ? error.message : '페이지 생성 중 오류가 발생했습니다.'}

다시 시도하거나 더 자세한 설명을 입력해주세요.`,
        isLoading: false,
      });
    } finally {
      setProcessing(false);
    }
  }, [input, isProcessing, addMessage, updateMessage, setProcessing, applyActions]);

  // Handle step-by-step input
  const handleGuidedInput = useCallback(async (userInput: string) => {
    addMessage({ role: 'user', content: userInput });
    setInput('');
    setSelectedOptions([]);
    setProcessing(true);

    const loadingId = addMessage({
      role: 'assistant',
      content: '',
      isLoading: true,
    });

    try {
      const { newState, response } = await processStepInput(conversationState, userInput);

      setConversationState(newState);

      updateMessage(loadingId, {
        content: response.message,
        isLoading: false,
        stepId: response.currentStep,
        options: response.options,
        inputType: response.inputType,
        progress: response.progress,
      });

      if (response.isReadyToGenerate) {
        await generatePage(newState.collectedData, loadingId);
      }

      if (response.currentStep === 'completed') {
        setGuidedMode(false);
      }
    } catch (error) {
      console.error('[Chat] Conversation error:', error);
      updateMessage(loadingId, {
        content: '죄송합니다. 오류가 발생했습니다. 다시 시도해주세요.',
        isLoading: false,
      });
    } finally {
      setProcessing(false);
    }
  }, [conversationState, addMessage, updateMessage, setProcessing, setConversationState, setGuidedMode]);

  // Generate page from collected data (guided mode)
  const generatePage = async (collectedData: Record<string, unknown>, messageId: string) => {
    updateMessage(messageId, {
      content: '🎨 **상세페이지를 생성하고 있습니다...**',
      isLoading: true,
    });

    try {
      const response = await fetch('/api/chat/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectedData }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate page');
      }

      const data = await response.json();

      updateMessage(messageId, {
        content: '✅ **상세페이지가 완성되었습니다!**\n\n오른쪽 미리보기에서 결과를 확인하세요.',
        isLoading: false,
        actions: data.actions,
      });

      if (data.actions) {
        applyActions(data.actions);
      }
    } catch (error) {
      console.error('Generate error:', error);
      updateMessage(messageId, {
        content: '페이지 생성 중 오류가 발생했습니다. 다시 시도해주세요.',
        isLoading: false,
      });
    }
  };

  // Handle free-form input (editing mode)
  const handleFreeInput = useCallback(async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isProcessing) return;

    // 항상 최신 store 상태 가져오기
    const latestSections = useEditorStore.getState().sections;
    const latestMessages = useChatStore.getState().messages;

    // 선택된 컴포넌트가 있으면 메시지에 표시
    let displayMessage = trimmedInput;
    if (selectedComponentInfo) {
      if (selectedComponentInfo.multiSelect) {
        displayMessage = `[${selectedComponentInfo.count}개 컴포넌트 수정] ${trimmedInput}`;
      } else if (selectedComponentInfo.componentType) {
        displayMessage = `[${selectedComponentInfo.componentType} 수정] ${trimmedInput}`;
      } else {
        displayMessage = `[${selectedComponentInfo.sectionName} 섹션] ${trimmedInput}`;
      }
    }

    addMessage({ role: 'user', content: displayMessage });
    setInput('');
    setProcessing(true);

    // 선택 해제
    if (selectedComponentInfo) {
      clearSelection();
    }

    const loadingId = addMessage({
      role: 'assistant',
      content: '',
      isLoading: true,
    });

    try {
      console.log('[ChatInterface] Sending sections to API:', latestSections.map(s => ({
        id: s.id,
        name: s.name,
        components: s.components.map(c => ({ id: c.id, type: c.type, style: c.style }))
      })));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedInput,
          productInfo,
          currentSections: latestSections,
          conversationHistory: latestMessages.map((m) => ({ role: m.role, content: m.content })),
          // 선택된 컴포넌트 정보 추가 (단일 또는 복수)
          selectedComponent: selectedComponentInfo ? (
            selectedComponentInfo.multiSelect ? {
              sectionIndex: selectedComponentInfo.sectionIndex,
              multiSelect: true,
              components: selectedComponentInfo.components,
            } : {
              sectionIndex: selectedComponentInfo.sectionIndex,
              componentIndex: selectedComponentInfo.componentIndex,
            }
          ) : null,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();

      updateMessage(loadingId, {
        content: data.message,
        isLoading: false,
        actions: data.actions,
      });

      if (data.actions && data.actions.length > 0) {
        applyActions(data.actions);
      }
    } catch (error) {
      console.error('Chat error:', error);
      updateMessage(loadingId, {
        content: '죄송합니다. 오류가 발생했습니다. 다시 시도해주세요.',
        isLoading: false,
      });
    } finally {
      setProcessing(false);
    }
  }, [input, isProcessing, productInfo, selectedComponentInfo, addMessage, updateMessage, setProcessing, applyActions, clearSelection]);

  // Send message based on current mode
  const sendMessage = useCallback(() => {
    if (chatMode === 'quick' && !isGuidedMode) {
      // Quick mode or editing mode
      if (sections.length > 0) {
        handleFreeInput();
      } else {
        handleQuickGenerate();
      }
    } else if (chatMode === 'guided' && isGuidedMode && isInGuidedMode(conversationState)) {
      // Guided mode
      const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');

      if (lastAssistantMessage?.inputType === 'multiselect') {
        handleGuidedInput(selectedOptions.join(','));
      } else if (lastAssistantMessage?.inputType === 'select' && selectedOptions.length > 0) {
        handleGuidedInput(selectedOptions[0]);
      } else {
        handleGuidedInput(input.trim());
      }
    } else {
      handleFreeInput();
    }
  }, [chatMode, isGuidedMode, conversationState, messages, selectedOptions, input, sections.length, handleGuidedInput, handleFreeInput, handleQuickGenerate]);

  // 한글 IME 조합 상태 추적
  const [isComposing, setIsComposing] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 한글 IME 조합 중일 때는 Enter 무시
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = () => {
    setIsComposing(false);
  };

  // Handle option selection
  const handleOptionSelect = (value: string) => {
    const lastMessage = [...messages].reverse().find(m => m.role === 'assistant');

    if (lastMessage?.inputType === 'multiselect') {
      setSelectedOptions(prev =>
        prev.includes(value)
          ? prev.filter(v => v !== value)
          : [...prev, value]
      );
    } else {
      setSelectedOptions([value]);
      handleGuidedInput(value);
    }
  };

  // Go back to previous step
  const handleGoBack = () => {
    const newState = goBackStep(conversationState);
    setConversationState(newState);
  };

  // Reset and start over
  const handleReset = () => {
    resetConversation();
  };

  // Switch mode
  const switchMode = (newMode: ChatMode) => {
    if (newMode !== chatMode) {
      resetConversation();
      setChatMode(newMode);
    }
  };

  // Get current progress for guided mode
  const currentProgress = chatMode === 'guided' && messages.length > 0
    ? ([...messages].reverse().find(m => m.role === 'assistant')?.progress || 0)
    : 0;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="border-b border-gray-200">
        <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-gray-900">AI 페이지 빌더</h2>
            <p className="text-xs text-gray-500">
              {chatMode === 'quick' ? '한 번에 생성' : '단계별 가이드'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDataPreview(!showDataPreview)}
              className={cn(
                "p-2 rounded-lg transition-colors",
                showDataPreview ? "bg-blue-100 text-blue-600" : "text-gray-500 hover:bg-gray-100"
              )}
              title="수집된 정보 보기"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
              title="처음부터 다시"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => switchMode('quick')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium transition-colors',
              chatMode === 'quick'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            )}
          >
            <Wand2 className="w-4 h-4" />
            빠른 생성
          </button>
          <button
            onClick={() => switchMode('guided')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium transition-colors',
              chatMode === 'guided'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            )}
          >
            <MessageSquare className="w-4 h-4" />
            단계별 가이드
          </button>
        </div>

        {/* Progress Bar (guided mode only) */}
        {chatMode === 'guided' && isGuidedMode && (
          <div className="px-4 py-2 bg-gray-50">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>진행 상황</span>
              <span>{currentProgress}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${currentProgress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Data Preview Panel */}
      <AnimatePresence>
        {showDataPreview && chatMode === 'guided' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-gray-200 bg-gray-50 overflow-hidden"
          >
            <div className="p-4 max-h-48 overflow-y-auto">
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Edit3 className="w-4 h-4" />
                수집된 정보
              </h4>
              <DataPreview
                data={conversationState.collectedData}
                onEdit={(field) => console.log('Edit:', field)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onOptionSelect={handleOptionSelect}
              selectedOptions={selectedOptions}
              showOptions={chatMode === 'guided'}
            />
          ))}
        </AnimatePresence>

        {/* Kling AI Generation Progress */}
        {isKlingGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GenerationProgress
              progress={klingProgressInfo}
              type={klingCurrentTask?.type || 'text-to-image'}
              isGenerating={isKlingGenerating}
            />
          </motion.div>
        )}

        {/* Kling AI Error Display */}
        {klingError && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <p className="text-red-600 text-sm">❌ {klingError}</p>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        {/* Selected Component Indicator */}
        <AnimatePresence>
          {selectedComponentInfo && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-3 overflow-hidden"
            >
              <div className="flex items-center justify-between px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-blue-700">
                    {selectedComponentInfo.multiSelect ? (
                      <>
                        <span className="font-medium">{selectedComponentInfo.count}개 컴포넌트</span>
                        <span className="text-blue-500 ml-1">
                          ({selectedComponentInfo.components?.map((c: { componentType: string }) => c.componentType).join(', ')})
                        </span>
                      </>
                    ) : selectedComponentInfo.componentType ? (
                      <>
                        <span className="font-medium">{selectedComponentInfo.componentType}</span>
                        {selectedComponentInfo.content && (
                          <span className="text-blue-500 ml-1">
                            "{selectedComponentInfo.content.slice(0, 30)}{selectedComponentInfo.content.length > 30 ? '...' : ''}"
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="font-medium">{selectedComponentInfo.sectionName} 섹션</span>
                    )}
                    <span className="text-blue-400 ml-1">선택됨</span>
                  </span>
                </div>
                <button
                  onClick={() => clearSelection()}
                  className="p-1 text-blue-400 hover:text-blue-600 hover:bg-blue-100 rounded"
                  title="선택 해제"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selected options for multiselect */}
        {selectedOptions.length > 0 && chatMode === 'guided' && (
          <div className="flex flex-wrap gap-2 mb-3">
            {selectedOptions.map((opt) => (
              <span
                key={opt}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
              >
                <Check className="w-3 h-3" />
                {opt}
                <button
                  onClick={() => setSelectedOptions(prev => prev.filter(v => v !== opt))}
                  className="ml-1 hover:text-blue-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          {conversationState.canGoBack && chatMode === 'guided' && isGuidedMode && (
            <button
              onClick={handleGoBack}
              disabled={isProcessing}
              className="px-3 py-3 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-xl"
              title="이전 단계로"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              placeholder={
                chatMode === 'quick'
                  ? sections.length > 0
                    ? "수정 사항을 입력하세요..."
                    : "예: AI 운세 서비스 상세페이지, 신비로운 분위기, 타겟은 30대..."
                  : "답변을 입력하세요..."
              }
              rows={chatMode === 'quick' && sections.length === 0 ? 3 : 1}
              className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              style={{ minHeight: '48px', maxHeight: '150px' }}
            />
          </div>

          <button
            onClick={sendMessage}
            disabled={(!input.trim() && selectedOptions.length === 0) || isProcessing}
            className={cn(
              'px-4 py-3 rounded-xl transition-all flex items-center justify-center',
              (input.trim() || selectedOptions.length > 0) && !isProcessing
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            )}
          >
            {isProcessing ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-2 text-center">
          Enter로 전송 · Shift+Enter로 줄바꿈
        </p>
      </div>
    </div>
  );
}

// ============================================
// Message Bubble Component
// ============================================

interface MessageBubbleProps {
  message: ChatMessage;
  onOptionSelect?: (value: string) => void;
  selectedOptions?: string[];
  showOptions?: boolean;
}

function MessageBubble({ message, onOptionSelect, selectedOptions = [], showOptions = true }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          isUser ? 'bg-gray-200' : 'bg-gradient-to-br from-blue-500 to-indigo-600'
        )}
      >
        {isUser ? <User className="w-4 h-4 text-gray-600" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      <div className={cn('flex flex-col max-w-[85%]', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'px-4 py-3 rounded-2xl text-sm',
            isUser
              ? 'bg-blue-600 text-white rounded-br-md'
              : 'bg-gray-100 text-gray-800 rounded-bl-md'
          )}
        >
          {message.isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{message.content || '생각 중...'}</span>
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{message.content}</div>
          )}
        </div>

        {/* Options for guided mode */}
        {showOptions && !isUser && message.options && message.options.length > 0 && !message.isLoading && (
          <div className="mt-3 w-full">
            <div className="grid gap-2">
              {message.options.map((option) => (
                <OptionButton
                  key={option.value}
                  option={option}
                  isSelected={selectedOptions.includes(option.value)}
                  isMultiSelect={message.inputType === 'multiselect'}
                  onClick={() => onOptionSelect?.(option.value)}
                />
              ))}
            </div>
            {message.inputType === 'multiselect' && (
              <p className="text-xs text-gray-400 mt-2">여러 개를 선택한 후 전송 버튼을 눌러주세요</p>
            )}
          </div>
        )}

        {message.actions && message.actions.length > 0 && (
          <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
            <Zap className="w-3 h-3" />
            <span>{message.actions.length}개 작업 적용됨</span>
          </div>
        )}

        <span className="text-xs text-gray-400 mt-1">
          {message.timestamp instanceof Date
            ? message.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
            : new Date(message.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  );
}

// ============================================
// Option Button Component
// ============================================

interface OptionButtonProps {
  option: StepOption;
  isSelected: boolean;
  isMultiSelect: boolean;
  onClick: () => void;
}

function OptionButton({ option, isSelected, isMultiSelect, onClick }: OptionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-4 py-3 rounded-xl border-2 transition-all',
        isSelected
          ? 'border-blue-500 bg-blue-50 text-blue-700'
          : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
      )}
    >
      <div className="flex items-center gap-3">
        {option.icon && <span className="text-xl">{option.icon}</span>}
        <div className="flex-1">
          <div className="font-medium text-sm">{option.label}</div>
          {option.description && (
            <div className="text-xs text-gray-500 mt-0.5">{option.description}</div>
          )}
        </div>
        {isMultiSelect && (
          <div
            className={cn(
              'w-5 h-5 rounded-md border-2 flex items-center justify-center',
              isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
            )}
          >
            {isSelected && <Check className="w-3 h-3 text-white" />}
          </div>
        )}
        {!isMultiSelect && (
          <ChevronRight className={cn('w-4 h-4', isSelected ? 'text-blue-500' : 'text-gray-400')} />
        )}
      </div>
    </button>
  );
}

// ============================================
// Data Preview Component
// ============================================

interface DataPreviewProps {
  data: Record<string, unknown>;
  onEdit: (field: string) => void;
}

function DataPreview({ data, onEdit }: DataPreviewProps) {
  const fieldLabels: Record<string, string> = {
    productType: '제품 유형',
    productName: '제품명',
    productDescription: '설명',
    uniqueValue: '핵심 가치',
    targetAudience: '타겟 고객',
    mood: '분위기',
    features: '주요 특징',
    selectedSections: '포함 섹션',
    includeImages: '이미지 생성',
    includeVideo: '비디오 생성',
    additionalNotes: '추가 정보',
  };

  const entries = Object.entries(data).filter(([, value]) => value !== undefined && value !== '');

  if (entries.length === 0) {
    return <p className="text-sm text-gray-400">아직 수집된 정보가 없습니다.</p>;
  }

  return (
    <div className="space-y-2">
      {entries.map(([key, value]) => (
        <button
          key={key}
          onClick={() => onEdit(key)}
          className="w-full text-left p-2 rounded-lg hover:bg-gray-100 transition-colors group"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <span className="text-xs text-gray-500">{fieldLabels[key] || key}</span>
              <div className="text-sm text-gray-800 truncate">
                {Array.isArray(value) ? value.join(', ') : String(value)}
              </div>
            </div>
            <Edit3 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 flex-shrink-0 mt-1" />
          </div>
        </button>
      ))}
    </div>
  );
}

export default ChatInterface;
