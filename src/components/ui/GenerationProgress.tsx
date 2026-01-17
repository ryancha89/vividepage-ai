'use client';

// ============================================
// VividPage AI - Generation Progress Component
// ============================================

import { useEffect, useState } from 'react';

interface ProgressInfo {
  percentage: number;
  elapsedTime: number;
  estimatedTotalTime: number;
  estimatedRemainingTime: number;
  remainingTimeText: string;
  stage: string;
}

interface GenerationProgressProps {
  progress: ProgressInfo | null;
  type: 'text-to-image' | 'text-to-video' | 'image-to-video';
  isGenerating: boolean;
}

export function GenerationProgress({
  progress,
  type,
  isGenerating,
}: GenerationProgressProps) {
  const [dots, setDots] = useState('');

  // Animated dots for processing state
  useEffect(() => {
    if (!isGenerating) {
      setDots('');
      return;
    }

    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);

    return () => clearInterval(interval);
  }, [isGenerating]);

  if (!isGenerating && !progress) {
    return null;
  }

  const percentage = progress?.percentage ?? 0;
  const stage = progress?.stage ?? '준비 중...';
  const remainingText = progress?.remainingTimeText ?? '계산 중...';

  // Get type-specific icon and color
  const getTypeInfo = () => {
    switch (type) {
      case 'text-to-image':
        return {
          icon: '🖼️',
          label: '이미지 생성',
          color: 'blue',
        };
      case 'text-to-video':
        return {
          icon: '🎬',
          label: '영상 생성',
          color: 'purple',
        };
      case 'image-to-video':
        return {
          icon: '✨',
          label: '이미지→영상 변환',
          color: 'indigo',
        };
    }
  };

  const typeInfo = getTypeInfo();

  // Format elapsed time
  const formatElapsedTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}초`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}분 ${secs}초`;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{typeInfo.icon}</span>
          <div>
            <h3 className="font-semibold text-gray-900">{typeInfo.label}</h3>
            <p className="text-sm text-gray-500">
              {stage}
              {isGenerating && percentage < 100 && dots}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold text-gray-900">{percentage}%</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden mb-4">
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out ${
            percentage === 100
              ? 'bg-green-500'
              : `bg-gradient-to-r from-${typeInfo.color}-500 to-${typeInfo.color}-600`
          }`}
          style={{ width: `${percentage}%` }}
        />
        {/* Animated shimmer effect while processing */}
        {isGenerating && percentage < 100 && (
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"
            style={{ width: `${percentage}%` }}
          />
        )}
      </div>

      {/* Time Info */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500">
          경과 시간: {formatElapsedTime(progress?.elapsedTime ?? 0)}
        </span>
        {percentage < 100 ? (
          <span className="text-gray-600 font-medium">{remainingText}</span>
        ) : (
          <span className="text-green-600 font-medium">✓ 완료</span>
        )}
      </div>

      {/* Stage Progress Indicator */}
      {percentage < 100 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span className={percentage >= 5 ? 'text-blue-600 font-medium' : ''}>
              대기
            </span>
            <span className={percentage >= 15 ? 'text-blue-600 font-medium' : ''}>
              분석
            </span>
            <span className={percentage >= 30 ? 'text-blue-600 font-medium' : ''}>
              생성
            </span>
            <span className={percentage >= 85 ? 'text-blue-600 font-medium' : ''}>
              마무리
            </span>
            <span className={percentage === 100 ? 'text-green-600 font-medium' : ''}>
              완료
            </span>
          </div>
          <div className="relative h-1 bg-gray-100 rounded-full mt-2">
            <div
              className="absolute inset-y-0 left-0 bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// Compact version for inline use
export function CompactProgress({
  progress,
  isGenerating,
}: {
  progress: ProgressInfo | null;
  isGenerating: boolean;
}) {
  if (!isGenerating && !progress) {
    return null;
  }

  const percentage = progress?.percentage ?? 0;
  const remainingText = progress?.remainingTimeText ?? '';

  return (
    <div className="flex items-center gap-3">
      {/* Mini progress bar */}
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            percentage === 100 ? 'bg-green-500' : 'bg-blue-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {/* Percentage and time */}
      <div className="flex items-center gap-2 text-sm whitespace-nowrap">
        <span className="font-medium text-gray-900">{percentage}%</span>
        {remainingText && percentage < 100 && (
          <span className="text-gray-500">({remainingText})</span>
        )}
      </div>
    </div>
  );
}

export default GenerationProgress;
