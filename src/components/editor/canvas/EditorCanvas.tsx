'use client';

// ============================================
// VividPage AI - Editor Canvas
// ============================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Copy,
  Trash2,
  Settings,
  ChevronUp,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore } from '@/store/editor-store';
import type { Section, SectionType } from '@/types/editor';

// ============================================
// Canvas Component
// ============================================

export function EditorCanvas() {
  const {
    sections,
    selectedSectionId,
    theme,
    ui,
    selectSection,
    reorderSections,
  } = useEditorStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sections.findIndex((s) => s.id === active.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      reorderSections(oldIndex, newIndex);
    }
  };

  // Apply theme as CSS variables
  const themeStyles = {
    '--color-primary': theme.colors.primary,
    '--color-secondary': theme.colors.secondary,
    '--color-accent': theme.colors.accent,
    '--color-background': theme.colors.background,
    '--color-surface': theme.colors.surface,
    '--color-text-primary': theme.colors.text,
    '--color-text-muted': theme.colors.textMuted,
    '--font-heading': theme.typography.headingFont,
    '--font-body': theme.typography.bodyFont,
    '--font-size-base': `${theme.typography.baseSize}px`,
    '--line-height-base': theme.typography.lineHeight,
  } as React.CSSProperties;

  return (
    <div
      className={cn(
        'min-h-full p-8 flex justify-center',
        ui.showGrid && !ui.previewMode && 'editor-canvas'
      )}
    >
      <div
        className="w-full max-w-[1200px] bg-white shadow-xl rounded-lg overflow-hidden"
        style={{
          ...themeStyles,
          transform: `scale(${ui.zoom / 100})`,
          transformOrigin: 'top center',
        }}
      >
        {sections.length === 0 ? (
          <EmptyCanvas />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {sections.map((section) => (
                <SortableSection
                  key={section.id}
                  section={section}
                  isSelected={selectedSectionId === section.id}
                  isPreviewMode={ui.previewMode}
                  onSelect={() => selectSection(section.id)}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}

        {/* Add Section Button */}
        {!ui.previewMode && sections.length > 0 && (
          <div className="p-8 flex justify-center border-t border-dashed border-gray-200">
            <button
              onClick={() => {
                useEditorStore.getState().addSection({
                  type: 'custom',
                  name: '새 섹션',
                  components: [],
                  style: {},
                  isLocked: false,
                });
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              섹션 추가
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// Empty Canvas
// ============================================

function EmptyCanvas() {
  const addSection = useEditorStore((state) => state.addSection);

  const handleAddHero = () => {
    console.log('Adding hero section...');
    addSection({
      type: 'hero',
      name: '히어로 섹션',
      components: [],
      style: { minHeight: '500px' },
      isLocked: false,
    });
  };

  return (
    <div className="min-h-[600px] flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Plus className="w-8 h-8 text-blue-500" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">
          상세페이지를 만들어보세요
        </h2>
        <p className="text-gray-500 mb-8">
          왼쪽 패널에서 섹션 템플릿을 선택하거나
          <br />
          아래 버튼을 클릭하여 시작하세요
        </p>
        <button
          type="button"
          onClick={handleAddHero}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          히어로 섹션으로 시작
        </button>
      </div>
    </div>
  );
}

// ============================================
// Sortable Section Component
// ============================================

interface SortableSectionProps {
  section: Section;
  isSelected: boolean;
  isPreviewMode: boolean;
  onSelect: () => void;
}

function SortableSection({
  section,
  isSelected,
  isPreviewMode,
  onSelect,
}: SortableSectionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { duplicateSection, removeSection, updateSection } = useEditorStore();

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'relative group',
        isDragging && 'z-50 opacity-90',
        !isPreviewMode && 'hover:outline hover:outline-2 hover:outline-brand-300'
      )}
      onClick={(e) => {
        e.stopPropagation();
        if (!isPreviewMode) onSelect();
      }}
    >
      {/* Section Toolbar (visible on hover in edit mode) */}
      {!isPreviewMode && (
        <div
          className={cn(
            'absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 bg-white rounded-lg shadow-lg border border-gray-200 transition-opacity z-10',
            isSelected || isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          )}
        >
          {/* Drag Handle */}
          <button
            {...attributes}
            {...listeners}
            className="p-1 rounded hover:bg-gray-100 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className="w-4 h-4 text-gray-400" />
          </button>
          <div className="w-px h-4 bg-gray-200" />
          {/* Section Name */}
          <span className="text-xs text-gray-500 px-2">{section.name}</span>
          <div className="w-px h-4 bg-gray-200" />
          {/* Actions */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              duplicateSection(section.id);
            }}
            className="p-1 rounded hover:bg-gray-100"
            title="복제"
          >
            <Copy className="w-4 h-4 text-gray-400" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeSection(section.id);
            }}
            className="p-1 rounded hover:bg-red-50 hover:text-red-500"
            title="삭제"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section Content */}
      <SectionRenderer section={section} isPreviewMode={isPreviewMode} />

      {/* Selection Indicator */}
      {isSelected && !isPreviewMode && (
        <div className="absolute inset-0 border-2 border-brand-500 pointer-events-none" />
      )}
    </motion.div>
  );
}

// ============================================
// Section Renderer
// ============================================

interface SectionRendererProps {
  section: Section;
  isPreviewMode: boolean;
}

function SectionRenderer({ section, isPreviewMode }: SectionRendererProps) {
  const sectionStyle: React.CSSProperties = {
    backgroundColor: section.style.backgroundColor || 'transparent',
    backgroundImage: section.style.backgroundImage,
    padding: section.style.padding || '64px 24px',
    minHeight: section.style.minHeight || 'auto',
  };

  // Render different section types
  switch (section.type) {
    case 'hero':
      return <HeroSection section={section} style={sectionStyle} />;
    case 'features':
      return <FeaturesSection section={section} style={sectionStyle} />;
    case 'gallery':
      return <GallerySection section={section} style={sectionStyle} />;
    case 'reviews':
      return <ReviewsSection section={section} style={sectionStyle} />;
    case 'faq':
      return <FAQSection section={section} style={sectionStyle} />;
    case 'cta':
      return <CTASection section={section} style={sectionStyle} />;
    default:
      return <CustomSection section={section} style={sectionStyle} />;
  }
}

// ============================================
// Section Type Components (Placeholder Templates)
// ============================================

function HeroSection({ section, style }: { section: Section; style: React.CSSProperties }) {
  const previewMode = useEditorStore((state) => state.ui.previewMode);

  const handleButtonClick = (e: React.MouseEvent, buttonName: string) => {
    e.stopPropagation();
    if (!previewMode) {
      // 에디터 모드에서는 클릭 피드백 제공
      alert(`"${buttonName}" 버튼이 선택되었습니다.\n\n오른쪽 패널에서 버튼 텍스트, 링크, 스타일을 편집할 수 있습니다.`);
    } else {
      // 미리보기 모드에서는 실제 동작 (데모용 알림)
      alert(`미리보기 모드: "${buttonName}" 버튼 클릭됨\n\n실제 배포 시 링크로 연결됩니다.`);
    }
  };

  return (
    <section style={style} className="relative">
      <div className="max-w-4xl mx-auto text-center">
        <h1
          className="text-4xl md:text-5xl font-bold mb-6"
          style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-heading)' }}
        >
          당신의 제품을 빛나게
        </h1>
        <p
          className="text-lg mb-8"
          style={{ color: 'var(--color-text-muted)', fontFamily: 'var(--font-body)' }}
        >
          AI가 만들어내는 고품질 상세페이지로 매출을 높이세요
        </p>
        <div className="flex gap-4 justify-center">
          <button
            type="button"
            onClick={(e) => handleButtonClick(e, '지금 시작하기')}
            className="px-8 py-3 rounded-lg font-medium text-white cursor-pointer hover:opacity-90 transition-opacity"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            지금 시작하기
          </button>
          <button
            type="button"
            onClick={(e) => handleButtonClick(e, '더 알아보기')}
            className="px-8 py-3 rounded-lg font-medium border-2 cursor-pointer hover:opacity-90 transition-opacity"
            style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
          >
            더 알아보기
          </button>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection({ section, style }: { section: Section; style: React.CSSProperties }) {
  const features = [
    { icon: '🚀', title: '빠른 제작', desc: 'AI가 몇 분 만에 완성' },
    { icon: '🎨', title: '프로 디자인', desc: '전문가 수준의 퀄리티' },
    { icon: '📈', title: '매출 향상', desc: '전환율 최적화 레이아웃' },
  ];

  return (
    <section style={style}>
      <div className="max-w-5xl mx-auto">
        <h2
          className="text-3xl font-bold text-center mb-12"
          style={{ color: 'var(--color-text-primary)' }}
        >
          왜 VividPage인가요?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                {f.title}
              </h3>
              <p style={{ color: 'var(--color-text-muted)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function GallerySection({ section, style }: { section: Section; style: React.CSSProperties }) {
  return (
    <section style={style}>
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center"
            >
              <span className="text-gray-400 text-sm">이미지 {i}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewsSection({ section, style }: { section: Section; style: React.CSSProperties }) {
  const reviews = [
    { name: '김민수', rating: 5, text: '정말 놀라운 서비스입니다!' },
    { name: '이영희', rating: 5, text: '상세페이지 제작 시간이 90% 줄었어요.' },
    { name: '박철수', rating: 5, text: '매출이 2배 이상 증가했습니다.' },
  ];

  return (
    <section style={{ ...style, backgroundColor: 'var(--color-surface)' }}>
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12" style={{ color: 'var(--color-text-primary)' }}>
          고객 후기
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((review, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-sm">
              <div className="flex gap-1 mb-3">
                {Array.from({ length: review.rating }).map((_, j) => (
                  <span key={j} className="text-yellow-400">★</span>
                ))}
              </div>
              <p className="mb-4" style={{ color: 'var(--color-text-muted)' }}>"{review.text}"</p>
              <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>{review.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection({ section, style }: { section: Section; style: React.CSSProperties }) {
  const faqs = [
    { q: '무료 체험이 가능한가요?', a: '네, 7일간 무료로 체험해보실 수 있습니다.' },
    { q: '수정은 몇 번까지 가능한가요?', a: '무제한으로 수정하실 수 있습니다.' },
    { q: '영상 제작도 가능한가요?', a: '네, AI 영상 생성 기능을 지원합니다.' },
  ];

  return (
    <section style={style}>
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12" style={{ color: 'var(--color-text-primary)' }}>
          자주 묻는 질문
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
              <button className="w-full px-6 py-4 text-left font-medium flex justify-between items-center">
                <span style={{ color: 'var(--color-text-primary)' }}>{faq.q}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </button>
              <div className="px-6 pb-4" style={{ color: 'var(--color-text-muted)' }}>
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection({ section, style }: { section: Section; style: React.CSSProperties }) {
  const previewMode = useEditorStore((state) => state.ui.previewMode);

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!previewMode) {
      alert(`"무료로 시작하기" 버튼이 선택되었습니다.\n\n오른쪽 패널에서 버튼을 편집할 수 있습니다.`);
    } else {
      alert(`미리보기 모드: 버튼 클릭됨\n\n실제 배포 시 링크로 연결됩니다.`);
    }
  };

  return (
    <section
      style={{
        ...style,
        backgroundColor: 'var(--color-primary)',
        padding: '80px 24px',
      }}
    >
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-white mb-4">
          지금 바로 시작하세요
        </h2>
        <p className="text-white/80 mb-8">
          무료 체험으로 VividPage의 마법을 경험해보세요
        </p>
        <button
          type="button"
          onClick={handleButtonClick}
          className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
        >
          무료로 시작하기
        </button>
      </div>
    </section>
  );
}

function CustomSection({ section, style }: { section: Section; style: React.CSSProperties }) {
  return (
    <section style={style} className="min-h-[200px] flex items-center justify-center">
      <div className="text-center text-gray-400">
        <p>커스텀 섹션</p>
        <p className="text-sm">컴포넌트를 추가하여 구성하세요</p>
      </div>
    </section>
  );
}

export default EditorCanvas;
