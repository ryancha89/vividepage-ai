'use client';

// ============================================
// VividPage AI - Interactive Page Preview
// 클릭하여 컴포넌트 선택 및 수정 가능
// ============================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Smartphone, Monitor, Tablet, ExternalLink, Download, X, MousePointer, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore } from '@/store/editor-store';
import { PromptBuilder } from '@/components/ai/PromptBuilder';
import type { Section, EditorComponent, HeadingComponent, TextComponent, ButtonComponent, ImageComponent } from '@/types/editor';

type ViewMode = 'desktop' | 'tablet' | 'mobile';

export function PagePreview() {
  const {
    sections,
    theme,
    selectedSectionId,
    selectedComponentIds,
    selectComponent,
    toggleComponentSelection,
    selectComponentRange,
    selectSection,
    clearSelection,
    updateComponent,
  } = useEditorStore();

  // Kling AI image generation state
  const [isGeneratingImage, setIsGeneratingImage] = React.useState(false);
  const [imagePrompt, setImagePrompt] = React.useState('');
  const [showImagePromptModal, setShowImagePromptModal] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<ViewMode>('desktop');

  const viewModes: { mode: ViewMode; icon: React.ReactNode; width: string }[] = [
    { mode: 'desktop', icon: <Monitor className="w-4 h-4" />, width: '100%' },
    { mode: 'tablet', icon: <Tablet className="w-4 h-4" />, width: '768px' },
    { mode: 'mobile', icon: <Smartphone className="w-4 h-4" />, width: '375px' },
  ];

  const getPreviewWidth = () => {
    switch (viewMode) {
      case 'tablet':
        return '768px';
      case 'mobile':
        return '375px';
      default:
        return '100%';
    }
  };

  // Kling AI 이미지 생성 함수
  const generateImageWithKling = async (prompt: string) => {
    if (!selectedSectionId || selectedComponentIds.length !== 1) return;

    const section = sections.find(s => s.id === selectedSectionId);
    if (!section) return;

    const component = section.components.find(c => c.id === selectedComponentIds[0]);
    if (!component || component.type !== 'image') return;

    setIsGeneratingImage(true);
    try {
      // 1. Create image generation task
      const createResponse = await fetch('/api/ai/kling/text-to-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          aspect_ratio: '16:9',
          n: 1,
        }),
      });

      const createData = await createResponse.json();
      if (!createData.success || !createData.taskId) {
        throw new Error(createData.error || 'Failed to create image task');
      }

      // 2. Poll for completion
      const taskId = createData.taskId;
      let attempts = 0;
      const maxAttempts = 60; // 5 minutes max
      const pollInterval = 5000; // 5 seconds

      while (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, pollInterval));
        attempts++;

        const statusResponse = await fetch(`/api/ai/kling/status?taskId=${taskId}&type=text-to-image`);
        const statusData = await statusResponse.json();

        if (statusData.status === 'completed' && statusData.url) {
          // Update the image component with the generated image URL
          updateComponent(selectedSectionId, component.id, {
            src: statusData.url,
            alt: prompt,
          } as Partial<ImageComponent>);
          setShowImagePromptModal(false);
          setImagePrompt('');
          break;
        } else if (statusData.status === 'failed') {
          throw new Error(statusData.error || 'Image generation failed');
        }
      }
    } catch (error) {
      console.error('Image generation error:', error);
      alert(error instanceof Error ? error.message : '이미지 생성에 실패했습니다.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // 선택된 컴포넌트가 이미지인지 확인
  const isImageSelected = () => {
    if (!selectedSectionId || selectedComponentIds.length !== 1) return false;
    const section = sections.find(s => s.id === selectedSectionId);
    if (!section) return false;
    const component = section.components.find(c => c.id === selectedComponentIds[0]);
    return component?.type === 'image';
  };

  // 선택된 컴포넌트 정보 가져오기
  const getSelectedInfo = () => {
    if (!selectedSectionId) return null;
    const section = sections.find(s => s.id === selectedSectionId);
    if (!section) return null;

    if (selectedComponentIds.length > 0) {
      const selectedComponents = section.components.filter(c => selectedComponentIds.includes(c.id));
      if (selectedComponents.length === 1) {
        const component = selectedComponents[0];
        return {
          type: 'component',
          count: 1,
          sectionName: section.name,
          componentType: component.type,
          content: getComponentContent(component),
        };
      } else if (selectedComponents.length > 1) {
        return {
          type: 'components',
          count: selectedComponents.length,
          sectionName: section.name,
          componentTypes: selectedComponents.map(c => c.type),
        };
      }
    }

    return {
      type: 'section',
      sectionName: section.name,
    };
  };

  const selectedInfo = getSelectedInfo();

  // 선택 해제
  const handleClearSelection = () => {
    clearSelection();
  };

  return (
    <div className="flex flex-col h-full bg-gray-100">
      {/* Preview Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-500" />
          <span className="font-medium text-gray-700">미리보기</span>
          {selectedInfo && (
            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full flex items-center gap-1">
              <MousePointer className="w-3 h-3" />
              선택됨
            </span>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {viewModes.map(({ mode, icon }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={cn(
                'p-2 rounded-md transition-colors',
                viewMode === mode ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'
              )}
            >
              {icon}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <ExternalLink className="w-4 h-4" />
          </button>
          <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Selected Component Info Bar */}
      <AnimatePresence>
        {selectedInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-blue-50 border-b border-blue-200 overflow-hidden"
          >
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <MousePointer className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    {selectedInfo.type === 'component'
                      ? `${selectedInfo.componentType} 선택됨`
                      : selectedInfo.type === 'components'
                      ? `${selectedInfo.count}개 컴포넌트 선택됨`
                      : `${selectedInfo.sectionName} 섹션 선택됨`
                    }
                  </p>
                  {selectedInfo.type === 'component' && selectedInfo.content && (
                    <p className="text-xs text-blue-700 truncate max-w-[300px]">
                      "{selectedInfo.content.slice(0, 50)}{selectedInfo.content.length > 50 ? '...' : ''}"
                    </p>
                  )}
                  {selectedInfo.type === 'components' && (
                    <p className="text-xs text-blue-700">
                      {selectedInfo.componentTypes?.join(', ')}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {/* Kling AI 이미지 생성 버튼 */}
                {isImageSelected() && (
                  <button
                    onClick={() => setShowImagePromptModal(true)}
                    disabled={isGeneratingImage}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-xs font-medium hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50"
                  >
                    {isGeneratingImage ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        생성 중...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        AI로 이미지 생성
                      </>
                    )}
                  </button>
                )}
                <span className="text-xs text-blue-600">
                  {selectedInfo.type === 'components'
                    ? 'Ctrl/Cmd+클릭으로 추가 선택, Shift+클릭으로 범위 선택'
                    : isImageSelected()
                    ? 'AI 버튼을 클릭하여 이미지 생성'
                    : '채팅창에서 수정 지시를 입력하세요'}
                </span>
                <button
                  onClick={handleClearSelection}
                  className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                  title="선택 해제"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto p-4">
        <motion.div
          layout
          className="mx-auto bg-white shadow-lg rounded-lg overflow-hidden"
          style={{
            width: getPreviewWidth(),
            maxWidth: '100%',
            minHeight: '600px',
          }}
        >
          {sections.length === 0 ? (
            <EmptyPreview />
          ) : (
            <AnimatePresence>
              {[...sections]
                .sort((a, b) => a.order - b.order)
                .map((section, sectionIndex) => (
                  <SectionPreview
                    key={section.id}
                    section={section}
                    sectionIndex={sectionIndex}
                    isSelected={selectedSectionId === section.id && selectedComponentIds.length === 0}
                    selectedComponentIds={selectedSectionId === section.id ? selectedComponentIds : []}
                    onSelectSection={() => selectSection(section.id)}
                    onSelectComponent={(componentId, addToSelection, rangeSelection) => {
                      if (rangeSelection) {
                        selectComponentRange(section.id, componentId);
                      } else if (addToSelection) {
                        toggleComponentSelection(section.id, componentId);
                      } else {
                        selectComponent(section.id, componentId);
                      }
                    }}
                  />
                ))}
            </AnimatePresence>
          )}
        </motion.div>
      </div>

      {/* PromptBuilder Modal */}
      <AnimatePresence>
        {showImagePromptModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowImagePromptModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-purple-500 to-pink-500">
                <div className="flex items-center gap-2 text-white">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-semibold">AI 이미지/영상 생성</span>
                </div>
                <button
                  onClick={() => setShowImagePromptModal(false)}
                  className="p-1 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* PromptBuilder */}
              <div className="max-h-[calc(90vh-60px)] overflow-y-auto">
                <PromptBuilder
                  onComplete={(result) => {
                    console.log('[PagePreview] Generation complete:', result);
                    // 선택된 이미지 컴포넌트에 결과 적용
                    if (selectedSectionId && selectedComponentIds.length === 1) {
                      const section = sections.find(s => s.id === selectedSectionId);
                      const component = section?.components.find(c => c.id === selectedComponentIds[0]);
                      if (component?.type === 'image' && result.type === 'image') {
                        updateComponent(selectedSectionId, component.id, {
                          src: result.url,
                        } as Partial<ImageComponent>);
                      }
                    }
                    setShowImagePromptModal(false);
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================
// Empty Preview State
// ============================================

function EmptyPreview() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Eye className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-700 mb-2">아직 페이지가 없어요</h3>
      <p className="text-sm text-gray-500 max-w-xs">
        왼쪽 채팅창에서 원하는 상세페이지를 만들어보세요.
        <br />
        예: "스킨케어 제품 상세페이지 만들어줘"
      </p>
    </div>
  );
}

// ============================================
// Section Preview Component
// ============================================

interface SectionPreviewProps {
  section: Section;
  sectionIndex: number;
  isSelected: boolean;
  selectedComponentIds: string[];
  onSelectSection: () => void;
  onSelectComponent: (componentId: string, addToSelection: boolean, rangeSelection: boolean) => void;
}

function SectionPreview({
  section,
  sectionIndex,
  isSelected,
  selectedComponentIds,
  onSelectSection,
  onSelectComponent,
}: SectionPreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'relative group transition-all cursor-pointer',
        isSelected && 'ring-2 ring-blue-500 ring-inset'
      )}
      style={{
        backgroundColor: section.style.backgroundColor || '#ffffff',
        backgroundImage: section.style.backgroundImage,
        padding: section.style.padding || '48px 24px',
        minHeight: section.style.minHeight,
      }}
      onClick={(e) => {
        // 컴포넌트 클릭이 아닌 경우에만 섹션 선택
        if (e.target === e.currentTarget) {
          onSelectSection();
        }
      }}
    >
      {/* Section Overlay on Hover */}
      <div className={cn(
        'absolute inset-0 transition-opacity pointer-events-none',
        'bg-blue-500/0 group-hover:bg-blue-500/5',
        isSelected && 'bg-blue-500/10'
      )} />

      {/* Section Label */}
      <div className={cn(
        'absolute top-2 left-2 px-2 py-1 rounded text-xs font-medium transition-opacity',
        'bg-gray-900/80 text-white opacity-0 group-hover:opacity-100',
        isSelected && 'opacity-100 bg-blue-600'
      )}>
        섹션 {sectionIndex + 1}: {section.name}
      </div>

      <div className="max-w-4xl mx-auto relative">
        {section.components.map((component, compIndex) => (
          <ComponentPreview
            key={component.id}
            component={component}
            sectionIndex={sectionIndex}
            componentIndex={compIndex}
            isSelected={selectedComponentIds.includes(component.id)}
            onSelect={(addToSelection, rangeSelection) => onSelectComponent(component.id, addToSelection, rangeSelection)}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ============================================
// Component Preview Component
// ============================================

interface ComponentPreviewProps {
  component: EditorComponent;
  sectionIndex: number;
  componentIndex: number;
  isSelected: boolean;
  onSelect: (addToSelection: boolean, rangeSelection: boolean) => void;
}

function ComponentPreview({
  component,
  sectionIndex,
  componentIndex,
  isSelected,
  onSelect
}: ComponentPreviewProps) {
  // 컴포넌트의 전체 스타일을 baseStyle로 사용 (모든 CSS 속성 지원)
  const baseStyle: React.CSSProperties = Object.fromEntries(
    Object.entries(component.style).filter(([, v]) => v !== undefined && v !== null)
  );

  // 디버그 로그
  console.log(`[PagePreview] Component ${sectionIndex}-${componentIndex} (${component.type}):`, {
    rawStyle: component.style,
    baseStyle,
  });

  // 중앙 정렬인 경우 wrapper에도 스타일 적용
  const isCentered = component.style.textAlign === 'center' || component.style.margin === '0 auto';

  const wrapperClasses = cn(
    'relative group/comp cursor-pointer transition-all rounded',
    isSelected
      ? 'ring-2 ring-blue-500 ring-offset-2'
      : 'hover:ring-2 hover:ring-blue-300 hover:ring-offset-1'
  );

  // wrapper 스타일 (중앙 정렬 지원)
  const wrapperStyle: React.CSSProperties = isCentered ? { textAlign: 'center' } : {};

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Shift+클릭으로 범위 선택, Ctrl/Cmd+클릭으로 복수 선택
    const rangeSelection = e.shiftKey;
    const addToSelection = e.ctrlKey || e.metaKey;
    onSelect(addToSelection, rangeSelection);
  };

  const renderComponent = () => {
    switch (component.type) {
      case 'heading': {
        const heading = component as HeadingComponent;
        const HeadingTag = `h${heading.level}` as keyof JSX.IntrinsicElements;
        const headingSizes: Record<number, string> = {
          1: '2.5rem',
          2: '2rem',
          3: '1.5rem',
          4: '1.25rem',
          5: '1rem',
          6: '0.875rem',
        };
        return (
          <HeadingTag
            style={{
              ...baseStyle,
              fontSize: baseStyle.fontSize || headingSizes[heading.level],
              fontWeight: baseStyle.fontWeight || '700',
              lineHeight: 1.2,
            }}
          >
            {heading.content}
          </HeadingTag>
        );
      }

      case 'text': {
        const text = component as TextComponent;
        return (
          <p
            style={{
              ...baseStyle,
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
            }}
          >
            {text.content}
          </p>
        );
      }

      case 'button': {
        const button = component as ButtonComponent;
        const variantStyles: Record<string, React.CSSProperties> = {
          primary: {
            backgroundColor: baseStyle.backgroundColor || '#3b82f6',
            color: baseStyle.color || '#ffffff',
            border: 'none',
          },
          secondary: {
            backgroundColor: baseStyle.backgroundColor || '#e5e7eb',
            color: baseStyle.color || '#374151',
            border: 'none',
          },
          outline: {
            backgroundColor: 'transparent',
            color: baseStyle.color || '#3b82f6',
            border: '2px solid currentColor',
          },
          ghost: {
            backgroundColor: 'transparent',
            color: baseStyle.color || '#374151',
            border: 'none',
          },
        };
        const sizeStyles: Record<string, React.CSSProperties> = {
          sm: { padding: '8px 16px', fontSize: '14px' },
          md: { padding: '12px 24px', fontSize: '16px' },
          lg: { padding: '16px 32px', fontSize: '18px' },
        };

        return (
          <button
            style={{
              ...variantStyles[button.variant],
              ...sizeStyles[button.size],
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'inline-block',
              // baseStyle을 마지막에 적용하여 사용자 스타일이 우선
              ...baseStyle,
            }}
          >
            {button.content}
          </button>
        );
      }

      case 'divider': {
        return (
          <hr
            style={{
              ...baseStyle,
              border: 'none',
              borderTop: `1px ${component.style.border || 'solid'} ${component.style.color || '#e5e7eb'}`,
              margin: baseStyle.margin || '24px 0',
            }}
          />
        );
      }

      case 'spacer': {
        return <div style={{ height: baseStyle.height || '24px' }} />;
      }

      case 'image': {
        const imageComp = component as ImageComponent;
        // 실제 이미지 URL이 있으면 이미지를 표시, 없으면 플레이스홀더
        if (imageComp.src && imageComp.src.trim() !== '') {
          return (
            <img
              src={imageComp.src}
              alt={imageComp.alt || '이미지'}
              style={{
                width: '100%',
                height: 'auto',
                objectFit: 'cover',
                borderRadius: '8px',
                ...baseStyle,
              }}
            />
          );
        }
        return (
          <div
            style={{
              backgroundColor: '#f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '200px',
              borderRadius: '8px',
              // baseStyle을 마지막에 적용하여 사용자 스타일이 우선
              ...baseStyle,
            }}
          >
            <span className="text-gray-400">이미지 플레이스홀더</span>
          </div>
        );
      }

      case 'video': {
        const videoComp = component as { src?: string };
        // 실제 비디오 URL이 있으면 비디오를 표시, 없으면 플레이스홀더
        if (videoComp.src && videoComp.src.trim() !== '') {
          return (
            <video
              src={videoComp.src}
              controls
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                ...baseStyle,
              }}
            />
          );
        }
        return (
          <div
            style={{
              ...baseStyle,
              backgroundColor: '#1f2937',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '300px',
              borderRadius: baseStyle.borderRadius || '8px',
            }}
          >
            <span className="text-gray-400">비디오 플레이스홀더</span>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className={wrapperClasses} style={wrapperStyle} onClick={handleClick}>
      {/* Component Label */}
      <div className={cn(
        'absolute -top-6 left-0 px-2 py-0.5 rounded text-xs font-medium transition-opacity z-10',
        'bg-blue-600 text-white',
        isSelected ? 'opacity-100' : 'opacity-0 group-hover/comp:opacity-100'
      )}>
        {component.type} ({sectionIndex + 1}-{componentIndex + 1})
      </div>

      {renderComponent()}
    </div>
  );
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

export default PagePreview;
