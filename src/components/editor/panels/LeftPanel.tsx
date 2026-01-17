'use client';

// ============================================
// VividPage AI - Left Panel (Components, Layers, Assets)
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import * as Tabs from '@radix-ui/react-tabs';
import {
  Layers,
  Component,
  Image as ImageIcon,
  Video,
  Type,
  Square,
  MousePointer2,
  LayoutGrid,
  Star,
  MessageSquare,
  HelpCircle,
  GitCompare,
  Megaphone,
  GripVertical,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Plus,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore } from '@/store/editor-store';
import type { SectionType } from '@/types/editor';

// ============================================
// Section Templates
// ============================================

const sectionTemplates: {
  type: SectionType;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}[] = [
  {
    type: 'hero',
    name: '히어로 섹션',
    icon: LayoutGrid,
    description: '메인 비주얼과 헤드라인',
  },
  {
    type: 'features',
    name: '특장점',
    icon: Star,
    description: '제품 특징 3단/4단 구성',
  },
  {
    type: 'gallery',
    name: '갤러리',
    icon: ImageIcon,
    description: '이미지/영상 갤러리',
  },
  {
    type: 'reviews',
    name: '리뷰',
    icon: MessageSquare,
    description: '고객 리뷰 및 후기',
  },
  {
    type: 'faq',
    name: 'FAQ',
    icon: HelpCircle,
    description: '자주 묻는 질문',
  },
  {
    type: 'comparison',
    name: '비교표',
    icon: GitCompare,
    description: '제품 비교 테이블',
  },
  {
    type: 'cta',
    name: 'CTA',
    icon: Megaphone,
    description: '구매 유도 버튼',
  },
];

// ============================================
// Left Panel Component
// ============================================

export function LeftPanel() {
  const { ui, setLeftPanelTab } = useEditorStore();

  return (
    <Tabs.Root
      value={ui.leftPanelTab}
      onValueChange={(v) => setLeftPanelTab(v as any)}
      className="flex flex-col h-full"
    >
      {/* Tab List */}
      <Tabs.List className="flex border-b border-gray-200 px-2 pt-2 gap-1 flex-shrink-0">
        <TabTrigger value="components" icon={Component} label="컴포넌트" />
        <TabTrigger value="layers" icon={Layers} label="레이어" />
        <TabTrigger value="assets" icon={ImageIcon} label="에셋" />
      </Tabs.List>

      {/* Tab Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs.Content value="components" className="h-full">
          <ComponentsTab />
        </Tabs.Content>
        <Tabs.Content value="layers" className="h-full">
          <LayersTab />
        </Tabs.Content>
        <Tabs.Content value="assets" className="h-full">
          <AssetsTab />
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
}

// ============================================
// Tab Trigger Component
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
// Components Tab
// ============================================

function ComponentsTab() {
  const { addSection } = useEditorStore();

  const handleAddSection = (type: SectionType) => {
    addSection({
      type,
      name: sectionTemplates.find((t) => t.type === type)?.name || type,
      components: [],
      style: {},
      isLocked: false,
    });
  };

  return (
    <div className="h-full overflow-y-auto custom-scrollbar p-4">
      {/* Section Templates */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          섹션 템플릿
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {sectionTemplates.map((template) => (
            <motion.button
              key={template.type}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAddSection(template.type)}
              className="flex flex-col items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 hover:border-brand-300 transition-colors group"
            >
              <template.icon className="w-6 h-6 text-gray-400 group-hover:text-brand-500 transition-colors" />
              <span className="text-xs font-medium text-gray-600">{template.name}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Basic Components */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          기본 요소
        </h3>
        <div className="space-y-1">
          <ComponentItem icon={Type} name="텍스트" />
          <ComponentItem icon={ImageIcon} name="이미지" />
          <ComponentItem icon={Video} name="비디오" />
          <ComponentItem icon={Square} name="버튼" />
          <ComponentItem icon={MousePointer2} name="구분선" />
        </div>
      </div>
    </div>
  );
}

function ComponentItem({
  icon: Icon,
  name,
}: {
  icon: React.ComponentType<{ className?: string }>;
  name: string;
}) {
  return (
    <div
      draggable
      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-grab active:cursor-grabbing transition-colors group"
    >
      <Icon className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
      <span className="text-sm text-gray-600">{name}</span>
    </div>
  );
}

// ============================================
// Layers Tab
// ============================================

function LayersTab() {
  const { sections, selectedSectionId, selectSection, removeSection, updateSection } =
    useEditorStore();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          섹션 ({sections.length})
        </span>
        <button
          onClick={() =>
            useEditorStore.getState().addSection({
              type: 'custom',
              name: '새 섹션',
              components: [],
              style: {},
              isLocked: false,
            })
          }
          className="p-1 rounded hover:bg-gray-100 transition-colors"
        >
          <Plus className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Section List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
        {sections.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            섹션을 추가해주세요
          </div>
        ) : (
          <div className="space-y-1">
            {sections.map((section, index) => (
              <motion.div
                key={section.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-colors',
                  selectedSectionId === section.id
                    ? 'bg-brand-50 border border-brand-200'
                    : 'hover:bg-gray-50 border border-transparent'
                )}
                onClick={() => selectSection(section.id)}
              >
                <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">
                    {section.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {section.components.length}개 요소
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      updateSection(section.id, { isLocked: !section.isLocked });
                    }}
                    className="p-1 rounded hover:bg-gray-100"
                  >
                    {section.isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-gray-400" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-gray-300" />
                    )}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSection(section.id);
                    }}
                    className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// Assets Tab
// ============================================

function AssetsTab() {
  const { assets, activeTasks } = useEditorStore();
  const pendingTasks = activeTasks.filter(
    (t) => t.status === 'pending' || t.status === 'processing'
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          AI 생성 에셋
        </span>
        <button className="text-xs text-brand-500 hover:text-brand-600 font-medium">
          + 새로 생성
        </button>
      </div>

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-100">
          <p className="text-xs text-amber-700 font-medium mb-2">
            생성 중 ({pendingTasks.length})
          </p>
          {pendingTasks.map((task) => (
            <div
              key={task.taskId}
              className="flex items-center gap-2 text-xs text-amber-600"
            >
              <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span className="truncate">{task.type}</span>
              {task.progress > 0 && <span>{task.progress}%</span>}
            </div>
          ))}
        </div>
      )}

      {/* Asset Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        {assets.length === 0 && pendingTasks.length === 0 ? (
          <div className="text-center py-8">
            <ImageIcon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-400">
              AI로 이미지나 영상을
              <br />
              생성해보세요
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="aspect-square bg-gray-100 rounded-lg overflow-hidden relative group"
              >
                {asset.thumbnailUrl ? (
                  <img
                    src={asset.thumbnailUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full ai-loading" />
                )}
                {asset.type === 'video' && (
                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/70 rounded text-[10px] text-white">
                    VIDEO
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default LeftPanel;
