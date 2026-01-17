'use client';

// ============================================
// VividPage AI - Chat-based Editor Page
// ============================================

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Settings, Download, Eye } from 'lucide-react';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { PagePreview } from '@/components/chat/PagePreview';
import { useEditorStore } from '@/store/editor-store';

export default function ChatEditorPage() {
  const { sections, projectName, setProjectName } = useEditorStore();
  const [showPreview, setShowPreview] = React.useState(true);

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0">
        {/* Left: Logo & Navigation */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">홈으로</span>
          </Link>
          <div className="h-6 w-px bg-gray-200" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">VividPage AI</span>
          </div>
        </div>

        {/* Center: Project Name */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="프로젝트 이름"
            className="text-sm font-medium text-gray-700 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1 text-center"
          />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
              showPreview
                ? 'bg-blue-100 text-blue-700'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Eye className="w-4 h-4" />
            미리보기
          </button>
          <Link
            href="/editor"
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4" />
            고급 편집
          </Link>
          <button
            className="flex items-center gap-2 px-4 py-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={sections.length === 0}
          >
            <Download className="w-4 h-4" />
            내보내기
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Panel */}
        <motion.div
          layout
          className="bg-white border-r border-gray-200 flex flex-col overflow-hidden"
          style={{ width: showPreview ? '400px' : '100%', maxWidth: showPreview ? '400px' : '600px', margin: showPreview ? 0 : '0 auto' }}
        >
          <ChatInterface />
        </motion.div>

        {/* Preview Panel */}
        {showPreview && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="flex-1 overflow-hidden"
          >
            <PagePreview />
          </motion.div>
        )}
      </div>

      {/* Status Bar */}
      <div className="h-8 bg-white border-t border-gray-200 flex items-center justify-between px-4 text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>{sections.length}개 섹션</span>
          <span>·</span>
          <span>자동 저장됨</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/guide" className="hover:text-gray-700">
            도움말
          </Link>
          <span>·</span>
          <span>Powered by Kling AI</span>
        </div>
      </div>
    </div>
  );
}
