'use client';

// ============================================
// VividPage AI - Editor Toolbar
// ============================================

import React from 'react';
import { motion } from 'framer-motion';
import {
  Type,
  Image as ImageIcon,
  Video,
  Square,
  Minus,
  Move,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  Link,
  Palette,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore, selectSelectedSection, selectSelectedComponents } from '@/store/editor-store';

// ============================================
// Editor Toolbar Component
// ============================================

export function EditorToolbar() {
  const selectedSection = useEditorStore(selectSelectedSection);
  const selectedComponents = useEditorStore(selectSelectedComponents);
  const previewMode = useEditorStore((state) => state.ui.previewMode);

  if (previewMode) {
    return (
      <div className="h-12 bg-amber-50 border-b border-amber-200 flex items-center justify-center">
        <span className="text-sm text-amber-700">미리보기 모드</span>
      </div>
    );
  }

  return (
    <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-2 flex-shrink-0">
      {/* Quick Add Tools */}
      <div className="flex items-center gap-1 pr-4 border-r border-gray-200">
        <ToolbarIconButton icon={Type} tooltip="텍스트 추가" />
        <ToolbarIconButton icon={ImageIcon} tooltip="이미지 추가" />
        <ToolbarIconButton icon={Video} tooltip="비디오 추가" />
        <ToolbarIconButton icon={Square} tooltip="버튼 추가" />
        <ToolbarIconButton icon={Minus} tooltip="구분선 추가" />
      </div>

      {/* Component-specific tools */}
      {selectedComponents.length === 1 && (
        <>
          {/* Text formatting tools */}
          {(selectedComponents[0].type === 'heading' || selectedComponents[0].type === 'text') && (
            <div className="flex items-center gap-1 px-4 border-r border-gray-200">
              <ToolbarIconButton icon={Bold} tooltip="굵게" />
              <ToolbarIconButton icon={Italic} tooltip="기울임" />
              <ToolbarIconButton icon={Underline} tooltip="밑줄" />
              <div className="w-px h-4 bg-gray-200 mx-1" />
              <ToolbarIconButton icon={AlignLeft} tooltip="왼쪽 정렬" />
              <ToolbarIconButton icon={AlignCenter} tooltip="가운데 정렬" />
              <ToolbarIconButton icon={AlignRight} tooltip="오른쪽 정렬" />
              <div className="w-px h-4 bg-gray-200 mx-1" />
              <ToolbarIconButton icon={Link} tooltip="링크" />
              <ToolbarIconButton icon={Palette} tooltip="색상" />
            </div>
          )}

          {/* Image/Video tools */}
          {(selectedComponents[0].type === 'image' || selectedComponents[0].type === 'video') && (
            <div className="flex items-center gap-2 px-4 border-r border-gray-200">
              <span className="text-xs text-gray-500">크기:</span>
              <select className="text-xs border border-gray-200 rounded px-2 py-1">
                <option value="auto">자동</option>
                <option value="full">전체 너비</option>
                <option value="50%">50%</option>
                <option value="custom">사용자 지정</option>
              </select>
            </div>
          )}
        </>
      )}

      {/* Selection info */}
      <div className="flex-1 flex justify-end">
        {selectedSection && selectedComponents.length === 0 && (
          <span className="text-xs text-gray-400">
            섹션: {selectedSection.name}
          </span>
        )}
        {selectedComponents.length === 1 && (
          <span className="text-xs text-gray-400">
            {selectedComponents[0].type} 선택됨
          </span>
        )}
        {selectedComponents.length > 1 && (
          <span className="text-xs text-gray-400">
            {selectedComponents.length}개 컴포넌트 선택됨
          </span>
        )}
      </div>
    </div>
  );
}

// ============================================
// Toolbar Icon Button
// ============================================

function ToolbarIconButton({
  icon: Icon,
  tooltip,
  active = false,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  tooltip: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      title={tooltip}
      className={cn(
        'w-8 h-8 flex items-center justify-center rounded transition-colors',
        active
          ? 'bg-brand-100 text-brand-600'
          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export default EditorToolbar;
