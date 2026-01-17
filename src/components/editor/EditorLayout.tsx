'use client';

// ============================================
// VividPage AI - Main Editor Layout
// ============================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Layers,
  Component,
  Image as ImageIcon,
  Palette,
  Settings,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Grid3X3,
  Save,
  Download,
  Play,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/components/ui/utils';
import { useEditorStore } from '@/store/editor-store';
import { LeftPanel } from './panels/LeftPanel';
import { RightPanel } from './panels/RightPanel';
import { EditorCanvas } from './canvas/EditorCanvas';
import { EditorToolbar } from './toolbar/EditorToolbar';

// ============================================
// Editor Layout Component
// ============================================

export function EditorLayout() {
  const {
    projectName,
    isSaving,
    ui,
    toggleLeftPanel,
    toggleRightPanel,
    setZoom,
    togglePreviewMode,
    toggleGrid,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useEditorStore();

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 overflow-hidden">
      {/* ========== Top Toolbar ========== */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0">
        {/* Left: Logo & Project Name */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900">VividPage</span>
          </div>
          <div className="h-6 w-px bg-gray-200" />
          <input
            type="text"
            value={projectName}
            onChange={(e) => useEditorStore.getState().setProjectName(e.target.value)}
            className="text-sm font-medium text-gray-700 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-brand-500 rounded px-2 py-1"
          />
          {isSaving && (
            <span className="text-xs text-gray-400 animate-pulse">저장 중...</span>
          )}
        </div>

        {/* Center: Quick Actions */}
        <div className="flex items-center gap-1">
          <ToolbarButton
            icon={Undo2}
            onClick={undo}
            disabled={!canUndo()}
            tooltip="실행 취소 (Ctrl+Z)"
          />
          <ToolbarButton
            icon={Redo2}
            onClick={redo}
            disabled={!canRedo()}
            tooltip="다시 실행 (Ctrl+Shift+Z)"
          />
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <ToolbarButton
            icon={ZoomOut}
            onClick={() => setZoom(ui.zoom - 10)}
            disabled={ui.zoom <= 25}
            tooltip="축소"
          />
          <span className="text-sm text-gray-600 w-12 text-center">{ui.zoom}%</span>
          <ToolbarButton
            icon={ZoomIn}
            onClick={() => setZoom(ui.zoom + 10)}
            disabled={ui.zoom >= 200}
            tooltip="확대"
          />
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <ToolbarButton
            icon={Grid3X3}
            onClick={toggleGrid}
            active={ui.showGrid}
            tooltip="그리드 표시"
          />
          <ToolbarButton
            icon={ui.previewMode ? EyeOff : Eye}
            onClick={togglePreviewMode}
            active={ui.previewMode}
            tooltip="미리보기 모드"
          />
        </div>

        {/* Right: Save & Export */}
        <div className="flex items-center gap-2">
          <Link
            href="/guide"
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="사용 가이드"
          >
            <HelpCircle className="w-4 h-4" />
            도움말
          </Link>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Save className="w-4 h-4" />
            저장
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            내보내기
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 text-sm text-white bg-green-500 hover:bg-green-600 rounded-lg transition-colors">
            <Play className="w-4 h-4" />
            게시
          </button>
        </div>
      </header>

      {/* ========== Main Content Area ========== */}
      <div className="flex-1 flex overflow-hidden">
        {/* ========== Left Panel ========== */}
        <AnimatePresence initial={false}>
          {!ui.isLeftPanelCollapsed && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: ui.leftPanelWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-r border-gray-200 flex flex-col overflow-hidden flex-shrink-0"
            >
              <LeftPanel />
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Left Panel Toggle */}
        <button
          onClick={toggleLeftPanel}
          className="w-5 flex items-center justify-center bg-gray-50 hover:bg-gray-100 border-r border-gray-200 transition-colors flex-shrink-0"
        >
          {ui.isLeftPanelCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {/* ========== Canvas Area ========== */}
        <main className="flex-1 flex flex-col overflow-hidden bg-gray-100">
          {/* Section Toolbar */}
          <EditorToolbar />

          {/* Canvas */}
          <div className="flex-1 overflow-auto custom-scrollbar">
            <EditorCanvas />
          </div>
        </main>

        {/* Right Panel Toggle */}
        <button
          onClick={toggleRightPanel}
          className="w-5 flex items-center justify-center bg-gray-50 hover:bg-gray-100 border-l border-gray-200 transition-colors flex-shrink-0"
        >
          {ui.isRightPanelCollapsed ? (
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {/* ========== Right Panel ========== */}
        <AnimatePresence initial={false}>
          {!ui.isRightPanelCollapsed && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: ui.rightPanelWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white border-l border-gray-200 flex flex-col overflow-hidden flex-shrink-0"
            >
              <RightPanel />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ============================================
// Toolbar Button Component
// ============================================

interface ToolbarButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  tooltip?: string;
}

function ToolbarButton({
  icon: Icon,
  onClick,
  disabled = false,
  active = false,
  tooltip,
}: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
      className={cn(
        'w-8 h-8 flex items-center justify-center rounded-lg transition-colors',
        disabled && 'opacity-40 cursor-not-allowed',
        active
          ? 'bg-brand-100 text-brand-600'
          : 'text-gray-600 hover:bg-gray-100'
      )}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

export default EditorLayout;
