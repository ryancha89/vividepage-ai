'use client';

// ============================================
// VividPage AI - Right Panel (Style, Settings, AI)
// ============================================

import React, { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import {
  Palette,
  Settings,
  Sparkles,
  Type,
  Pipette,
  RefreshCw,
  Upload,
  Wand2,
  ImageIcon,
  Video,
  Loader2,
  CheckCircle,
  AlertCircle,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore, selectSelectedSection, selectSelectedComponents } from '@/store/editor-store';
import { useKlingGeneration } from '@/lib/kling-ai/hooks';
import { GenerationProgress } from '@/components/ui/GenerationProgress';
import { PromptBuilder } from '@/components/ai/PromptBuilder';
import type { ColorPalette } from '@/types/editor';

// ============================================
// Right Panel Component
// ============================================

export function RightPanel() {
  const { ui, setRightPanelTab } = useEditorStore();

  return (
    <Tabs.Root
      value={ui.rightPanelTab}
      onValueChange={(v) => setRightPanelTab(v as any)}
      className="flex flex-col h-full"
    >
      {/* Tab List */}
      <Tabs.List className="flex border-b border-gray-200 px-2 pt-2 gap-1 flex-shrink-0">
        <TabTrigger value="style" icon={Palette} label="스타일" />
        <TabTrigger value="settings" icon={Settings} label="설정" />
        <TabTrigger value="ai" icon={Sparkles} label="AI" />
      </Tabs.List>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs.Content value="style" className="h-full data-[state=active]:block data-[state=inactive]:hidden">
          <StyleTab />
        </Tabs.Content>
        <Tabs.Content value="settings" className="h-full data-[state=active]:block data-[state=inactive]:hidden">
          <SettingsTab />
        </Tabs.Content>
        <Tabs.Content value="ai" className="h-full outline-none">
          <AITab />
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
}

// ============================================
// Tab Trigger
// ============================================

function TabTrigger({
  value,
  icon: Icon,
  label,
}: {
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Tabs.Trigger
      value={value}
      className={cn(
        'flex items-center gap-1.5 px-3 py-2 text-sm rounded-t-lg transition-colors',
        'text-gray-500 hover:text-gray-700',
        'data-[state=active]:bg-white data-[state=active]:text-brand-600',
        'data-[state=active]:border data-[state=active]:border-b-0 data-[state=active]:border-gray-200'
      )}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </Tabs.Trigger>
  );
}

// ============================================
// Style Tab - Theme Configuration
// ============================================

function StyleTab() {
  const theme = useEditorStore((state) => state.theme);
  const updateThemeColors = useEditorStore((state) => state.updateThemeColors);
  const updateThemeTypography = useEditorStore((state) => state.updateThemeTypography);
  const selectedSection = useEditorStore(selectSelectedSection);
  const selectedComponents = useEditorStore(selectSelectedComponents);

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      {/* Color Palette Section */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">색상 팔레트</h3>
          <button className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-600">
            <Pipette className="w-3.5 h-3.5" />
            이미지에서 추출
          </button>
        </div>

        <div className="space-y-3">
          <ColorInput
            label="Primary"
            value={theme.colors.primary}
            onChange={(color) => updateThemeColors({ primary: color })}
          />
          <ColorInput
            label="Secondary"
            value={theme.colors.secondary}
            onChange={(color) => updateThemeColors({ secondary: color })}
          />
          <ColorInput
            label="Accent"
            value={theme.colors.accent}
            onChange={(color) => updateThemeColors({ accent: color })}
          />
          <ColorInput
            label="Background"
            value={theme.colors.background}
            onChange={(color) => updateThemeColors({ background: color })}
          />
          <ColorInput
            label="Text"
            value={theme.colors.text}
            onChange={(color) => updateThemeColors({ text: color })}
          />
        </div>

        {/* AI Color Suggestion */}
        <button className="w-full mt-4 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-brand-50 to-indigo-50 hover:from-brand-100 hover:to-indigo-100 rounded-lg text-sm text-brand-600 transition-colors">
          <Wand2 className="w-4 h-4" />
          AI 색상 조합 추천
        </button>
      </div>

      {/* Typography Section */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">타이포그래피</h3>
          <button className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-600">
            <Upload className="w-3.5 h-3.5" />
            폰트 업로드
          </button>
        </div>

        <div className="space-y-4">
          {/* Heading Font */}
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">제목 폰트</label>
            <select
              value={theme.typography.headingFont}
              onChange={(e) => updateThemeTypography({ headingFont: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="Pretendard">Pretendard</option>
              <option value="Noto Sans KR">Noto Sans KR</option>
              <option value="Spoqa Han Sans">Spoqa Han Sans</option>
              <option value="NanumSquare">NanumSquare</option>
            </select>
          </div>

          {/* Body Font */}
          <div>
            <label className="text-xs text-gray-500 mb-1.5 block">본문 폰트</label>
            <select
              value={theme.typography.bodyFont}
              onChange={(e) => updateThemeTypography({ bodyFont: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="Pretendard">Pretendard</option>
              <option value="Noto Sans KR">Noto Sans KR</option>
              <option value="Spoqa Han Sans">Spoqa Han Sans</option>
            </select>
          </div>

          {/* Base Size */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-gray-500">기본 글꼴 크기</label>
              <span className="text-xs text-gray-400">{theme.typography.baseSize}px</span>
            </div>
            <Slider.Root
              value={[theme.typography.baseSize]}
              onValueChange={([v]) => updateThemeTypography({ baseSize: v })}
              min={12}
              max={20}
              step={1}
              className="relative flex items-center w-full h-5"
            >
              <Slider.Track className="relative h-1 w-full rounded-full bg-gray-200">
                <Slider.Range className="absolute h-full rounded-full bg-brand-500" />
              </Slider.Track>
              <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-brand-500 rounded-full focus:outline-none" />
            </Slider.Root>
          </div>

          {/* Line Height */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-gray-500">행간</label>
              <span className="text-xs text-gray-400">{theme.typography.lineHeight}</span>
            </div>
            <Slider.Root
              value={[theme.typography.lineHeight * 10]}
              onValueChange={([v]) => updateThemeTypography({ lineHeight: v / 10 })}
              min={12}
              max={24}
              step={1}
              className="relative flex items-center w-full h-5"
            >
              <Slider.Track className="relative h-1 w-full rounded-full bg-gray-200">
                <Slider.Range className="absolute h-full rounded-full bg-brand-500" />
              </Slider.Track>
              <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-brand-500 rounded-full focus:outline-none" />
            </Slider.Root>
          </div>
        </div>
      </div>

      {/* Selected Element Style */}
      {(selectedSection || selectedComponents.length > 0) && (
        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            {selectedComponents.length > 1
              ? `${selectedComponents.length}개 요소 선택됨`
              : selectedComponents.length === 1
              ? '선택된 요소'
              : '선택된 섹션'}
          </h3>
          <div className="text-xs text-gray-400">
            개별 스타일 편집 영역
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// Color Input Component
// ============================================

function ColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-lg cursor-pointer border border-gray-200 overflow-hidden"
        />
      </div>
      <div className="flex-1">
        <label className="text-xs text-gray-500 block">{label}</label>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="text-sm text-gray-700 bg-transparent border-none p-0 focus:outline-none uppercase"
        />
      </div>
    </div>
  );
}

// ============================================
// Settings Tab
// ============================================

function SettingsTab() {
  const theme = useEditorStore((state) => state.theme);

  return (
    <div className="h-full overflow-y-auto custom-scrollbar p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">페이지 설정</h3>

      <div className="space-y-4">
        {/* Container Width */}
        <div>
          <label className="text-xs text-gray-500 mb-1.5 block">최대 너비</label>
          <select className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500">
            <option value="1200">1200px (기본)</option>
            <option value="1440">1440px (넓게)</option>
            <option value="100%">100% (전체 너비)</option>
          </select>
        </div>

        {/* Section Padding */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-gray-500">섹션 간격</label>
            <span className="text-xs text-gray-400">{theme.spacing.sectionPadding}px</span>
          </div>
          <Slider.Root
            value={[theme.spacing.sectionPadding]}
            min={24}
            max={120}
            step={8}
            className="relative flex items-center w-full h-5"
          >
            <Slider.Track className="relative h-1 w-full rounded-full bg-gray-200">
              <Slider.Range className="absolute h-full rounded-full bg-brand-500" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-brand-500 rounded-full focus:outline-none" />
          </Slider.Root>
        </div>

        {/* Border Radius */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-gray-500">모서리 둥글기</label>
            <span className="text-xs text-gray-400">{theme.borderRadius}px</span>
          </div>
          <Slider.Root
            value={[theme.borderRadius]}
            min={0}
            max={24}
            step={2}
            className="relative flex items-center w-full h-5"
          >
            <Slider.Track className="relative h-1 w-full rounded-full bg-gray-200">
              <Slider.Range className="absolute h-full rounded-full bg-brand-500" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-white border-2 border-brand-500 rounded-full focus:outline-none" />
          </Slider.Root>
        </div>
      </div>
    </div>
  );
}

// ============================================
// AI Tab - Generation Interface
// ============================================

function AITab() {
  // Mode toggle: 'simple' for quick generation, 'advanced' for PromptBuilder
  const [aiMode, setAiMode] = useState<'simple' | 'advanced'>('advanced');
  const [prompt, setPrompt] = useState('');
  const [generationType, setGenerationType] = useState<'image' | 'video'>('image');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [duration, setDuration] = useState<5 | 10>(5);
  const [lastResult, setLastResult] = useState<{ success: boolean; message: string } | null>(null);
  const [autoEnhance, setAutoEnhance] = useState(true);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

  // Kling AI generation hook
  const {
    generate: generateWithKling,
    isGenerating,
    currentTask,
    progressInfo,
    result: generationResult,
    error: klingError,
    clearResult,
  } = useKlingGeneration();

  // Debug: Log state changes
  console.log('[AITab] Current state:', { isGenerating, generationResult, klingError, lastResult });

  // Enhance prompt function
  const handleEnhancePrompt = async () => {
    if (!prompt.trim() || isEnhancing) return;

    setIsEnhancing(true);
    try {
      const response = await fetch('/api/ai/prompt/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          mediaType: generationType,
          duration,
        }),
      });

      const data = await response.json();
      if (data.success && data.enhanced) {
        setEnhancedPrompt(data.enhanced);
        setLastResult({
          success: true,
          message: `프롬프트 개선 완료!\n\n${data.explanation || ''}`,
        });
      }
    } catch (err) {
      console.error('Prompt enhancement error:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setLastResult(null);
    let finalPrompt = prompt.trim();

    // Auto-enhance if enabled
    if (autoEnhance && !enhancedPrompt) {
      setIsEnhancing(true);
      setLastResult({ success: true, message: '프롬프트 최적화 중...' });

      try {
        const response = await fetch('/api/ai/prompt/enhance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            mediaType: generationType,
            duration,
          }),
        });

        const data = await response.json();
        if (data.success && data.enhanced) {
          finalPrompt = data.enhanced;
          setEnhancedPrompt(data.enhanced);
          console.log('[AITab] Enhanced prompt:', finalPrompt);
        }
      } catch (err) {
        console.error('Auto-enhance error:', err);
      } finally {
        setIsEnhancing(false);
      }
    } else if (enhancedPrompt) {
      finalPrompt = enhancedPrompt;
    }

    const callbacks = {
      onComplete: (result: { url: string; duration?: number }) => {
        console.log('[AITab] ✅ Generation complete!', result);
        setLastResult({
          success: true,
          message: `생성 완료!\nURL: ${result.url}${result.duration ? `\n길이: ${result.duration}초` : ''}`
        });
        setEnhancedPrompt(null); // Reset for next generation
      },
      onError: (error: string) => {
        console.log('[AITab] ❌ Generation failed:', error);
        setLastResult({
          success: false,
          message: `생성 실패: ${error}`
        });
      },
    };

    try {
      if (generationType === 'image') {
        await generateWithKling(
          {
            type: 'text-to-image',
            prompt: finalPrompt,
            aspectRatio,
          },
          callbacks
        );
      } else {
        await generateWithKling(
          {
            type: 'text-to-video',
            prompt: finalPrompt,
            aspectRatio,
            duration,
            mode: 'std',
          },
          callbacks
        );
      }

      setLastResult({ success: true, message: '생성이 시작되었습니다!' });
    } catch (err) {
      setLastResult({
        success: false,
        message: err instanceof Error ? err.message : '생성 실패'
      });
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Mode Toggle */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 flex-shrink-0">
        <span className="text-xs text-gray-500">생성 모드</span>
        <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
          <button
            onClick={() => setAiMode('simple')}
            className={cn(
              'flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors',
              aiMode === 'simple'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <Zap className="w-3 h-3" />
            빠른
          </button>
          <button
            onClick={() => setAiMode('advanced')}
            className={cn(
              'flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors',
              aiMode === 'advanced'
                ? 'bg-white text-brand-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            <SlidersHorizontal className="w-3 h-3" />
            상세
          </button>
        </div>
      </div>

      {/* Advanced Mode - PromptBuilder */}
      {aiMode === 'advanced' ? (
        <PromptBuilder
          onComplete={(result) => {
            console.log('[AITab] PromptBuilder complete:', result);
            setLastResult({
              success: true,
              message: `${result.type === 'image' ? '이미지' : '영상'} 생성 완료!`,
            });
          }}
        />
      ) : (
        /* Simple Mode - Quick Generation */
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
          {/* Generation Type Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setGenerationType('image')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors',
                generationType === 'image'
                  ? 'bg-brand-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <ImageIcon className="w-4 h-4" />
              이미지
            </button>
            <button
              onClick={() => setGenerationType('video')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors',
                generationType === 'video'
                  ? 'bg-brand-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Video className="w-4 h-4" />
              비디오
            </button>
          </div>

      {/* Prompt Input */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs text-gray-500">프롬프트</label>
          <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
            <input
              type="checkbox"
              checked={autoEnhance}
              onChange={(e) => setAutoEnhance(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            자동 최적화
          </label>
        </div>
        <textarea
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setEnhancedPrompt(null); // Reset enhanced prompt when user types
          }}
          placeholder="한국어로 대충 설명해도 OK! 예: '신비로운 수정구슬 영상'"
          className="w-full h-24 px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          onClick={handleEnhancePrompt}
          disabled={!prompt.trim() || isEnhancing}
          className={cn(
            "mt-2 flex items-center gap-1 text-xs transition-colors",
            !prompt.trim() || isEnhancing
              ? "text-gray-400 cursor-not-allowed"
              : "text-brand-500 hover:text-brand-600 cursor-pointer"
          )}
        >
          {isEnhancing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              최적화 중...
            </>
          ) : (
            <>
              <Wand2 className="w-3.5 h-3.5" />
              프롬프트 미리보기
            </>
          )}
        </button>
      </div>

      {/* Enhanced Prompt Preview */}
      {enhancedPrompt && (
        <div className="mb-4 p-3 bg-gradient-to-r from-brand-50 to-indigo-50 border border-brand-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-brand-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              최적화된 프롬프트
            </span>
            <button
              onClick={() => setEnhancedPrompt(null)}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              취소
            </button>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{enhancedPrompt}</p>
        </div>
      )}

      {/* Aspect Ratio */}
      <div className="mb-4">
        <label className="text-xs text-gray-500 mb-1.5 block">화면 비율</label>
        <div className="flex gap-2">
          {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
            <button
              key={ratio}
              onClick={() => setAspectRatio(ratio)}
              className={cn(
                'flex-1 py-2 text-xs rounded-lg border transition-colors',
                aspectRatio === ratio
                  ? 'border-brand-500 bg-brand-50 text-brand-600'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              )}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Video Duration (only for video) */}
      {generationType === 'video' && (
        <div className="mb-4">
          <label className="text-xs text-gray-500 mb-1.5 block">영상 길이</label>
          <div className="flex gap-2">
            {([5, 10] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDuration(d)}
                className={cn(
                  'flex-1 py-2 text-xs rounded-lg border transition-colors',
                  duration === d
                    ? 'border-brand-500 bg-brand-50 text-brand-600'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                )}
              >
                {d}초
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Generate Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log('[AITab] Generate button clicked, prompt:', prompt, 'isGenerating:', isGenerating);
          handleGenerate();
        }}
        disabled={!prompt.trim() || isGenerating || isEnhancing}
        style={{ pointerEvents: 'auto' }}
        className={cn(
          'w-full flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-colors relative z-50',
          !prompt.trim() || isGenerating || isEnhancing
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-brand-500 to-indigo-500 text-white hover:from-brand-600 hover:to-indigo-600 cursor-pointer active:scale-95'
        )}
      >
        {isEnhancing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            프롬프트 최적화 중...
          </>
        ) : isGenerating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            생성 중...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            {generationType === 'image' ? 'AI로 이미지 생성' : 'AI로 비디오 생성'}
            {autoEnhance && !enhancedPrompt && (
              <span className="text-xs opacity-75">(자동 최적화)</span>
            )}
          </>
        )}
      </button>

      {/* Generation Progress */}
      {isGenerating && (
        <div className="mt-4">
          <GenerationProgress
            progress={progressInfo}
            type={currentTask?.type || (generationType === 'image' ? 'text-to-image' : 'text-to-video')}
            isGenerating={isGenerating}
          />
        </div>
      )}

      {/* Error Display */}
      {klingError && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600">{klingError}</p>
        </div>
      )}

      {/* Success Message */}
      {lastResult?.success && !isGenerating && !generationResult && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-600">{lastResult.message}</p>
        </div>
      )}

      {/* Generation Result Display */}
      {generationResult && (
        <div className="mt-4 p-4 bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-green-700">
                {generationResult.type === 'image' ? '이미지' : '영상'} 생성 완료!
              </span>
            </div>
            <button
              onClick={clearResult}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              닫기
            </button>
          </div>

          {/* Result Preview */}
          <div className="rounded-lg overflow-hidden bg-black">
            {generationResult.type === 'image' ? (
              <img
                src={generationResult.url}
                alt="Generated image"
                className="w-full h-auto"
              />
            ) : (
              <video
                src={generationResult.url}
                controls
                autoPlay
                loop
                className="w-full h-auto"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-3">
            <a
              href={generationResult.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              새 탭에서 열기
            </a>
            <a
              href={generationResult.url}
              download
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-brand-500 rounded-lg text-sm text-white hover:bg-brand-600"
            >
              다운로드
            </a>
          </div>
        </div>
      )}

      {/* Refinement Section */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          빠른 수정
        </h4>
        <div className="flex flex-wrap gap-2">
          {['더 밝게', '더 어둡게', '더 역동적으로', '더 차분하게', '색감 강조'].map(
            (refinement) => (
              <button
                key={refinement}
                className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-colors"
              >
                {refinement}
              </button>
            )
          )}
        </div>
      </div>

      {/* 테스트용 영상 삽입 버튼 */}
      <div className="mt-6 pt-4 border-t border-red-200">
        <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3">
          🧪 테스트 (개발용)
        </h4>
        <TestVideoInsertButton />
      </div>
        </div>
      )}
    </div>
  );
}

// 테스트용 영상 삽입 버튼 컴포넌트
function TestVideoInsertButton() {
  const { sections, updateComponent } = useEditorStore();
  const [status, setStatus] = React.useState<string | null>(null);

  const testVideoUrl = 'https://v16-kling-fdl.klingai.com/bs2/upload-ylab-stunt-sgp/muse/840939461264408628/VIDEO/20260117/392b52bedf001b71b6ce188aa4da74db-ba301a62-fcfa-4b4e-89ef-970fa43b435d.mp4?cacheKey=ChtzZWN1cml0eS5rbGluZy5tZXRhX2VuY3J5cHQSsAH3cQZT-FNyGaGqoHLyyTD9mQF7owC-PIkz3e8TwFfzhSqGKq_3ERM5vd5rD-U7CaVIvayCRMbBV8IahFy-4m-vPKdpL1bI4a_JkqnkNaJJxv303e0qv1VEnYMlO6KEtQb9a9bhy7VAG7q9VPK9nWOVGo-WMm84FtHdnKUHiszQ59Rh9I6-zmnJYzyF0_DF2l8JdjjXOx5_yZBB0mG8_fQ0IEf5lzozUHBGEUMftgFcCxoSI394zzPJZ_uhWSjkByU4CYy1IiBDuEwjZP6-V58A7EvBkeihV1_XE6UaqAdDDnbY_1DgtygFMAE&x-kcdn-pid=112781&ksSecret=a9cb738c3beb06aa90d0406199b335b3&ksTime=6991fb56';

  const handleTestInsert = () => {
    if (sections.length === 0) {
      setStatus('❌ 섹션이 없습니다');
      return;
    }

    const section = sections[0];
    if (!section.components || section.components.length === 0) {
      setStatus('❌ 컴포넌트가 없습니다');
      return;
    }

    const component = section.components[0];
    console.log('[Test] Inserting video to:', section.id, component.id);

    updateComponent(section.id, component.id, {
      type: 'video',
      src: testVideoUrl,
      autoPlay: true,
      loop: true,
      muted: true,
    });

    setStatus(`✅ 영상 삽입 완료! (섹션: ${section.name}, 컴포넌트: ${component.type})`);
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleTestInsert}
        className="w-full px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm rounded-lg transition-colors"
      >
        🎬 첫 번째 컴포넌트에 테스트 영상 삽입
      </button>
      {status && (
        <p className="text-xs text-gray-600">{status}</p>
      )}
      <p className="text-xs text-gray-400">
        섹션 수: {sections.length},
        첫 섹션 컴포넌트: {sections[0]?.components?.length || 0}개
      </p>
    </div>
  );
}

export default RightPanel;
