// ============================================
// VividPage AI - Progress Tracking System
// ============================================
//
// Kling AI API doesn't provide actual progress percentage.
// This module estimates progress based on:
// 1. Historical average generation times
// 2. Task type (image vs video)
// 3. Video mode (std vs pro) and duration
// ============================================

export interface ProgressInfo {
  /** Current progress percentage (0-100) */
  progress: number;
  /** Estimated total time in seconds */
  estimatedTotalTime: number;
  /** Elapsed time in seconds */
  elapsedTime: number;
  /** Estimated remaining time in seconds */
  estimatedRemainingTime: number;
  /** Human readable remaining time */
  remainingTimeText: string;
  /** Current stage description */
  stage: string;
  /** Task status */
  status: 'pending' | 'processing' | 'completed' | 'failed';
}

// Average generation times based on task type (in seconds)
// These are estimates and should be adjusted based on actual usage data
const ESTIMATED_TIMES = {
  'text-to-image': {
    default: 30, // ~30 seconds for image generation
  },
  'text-to-video': {
    'std-5': 120,   // 2 minutes for 5s standard video
    'std-10': 180,  // 3 minutes for 10s standard video
    'pro-5': 240,   // 4 minutes for 5s professional video
    'pro-10': 360,  // 6 minutes for 10s professional video
  },
  'image-to-video': {
    'std-5': 90,    // 1.5 minutes
    'std-10': 150,  // 2.5 minutes
    'pro-5': 180,   // 3 minutes
    'pro-10': 300,  // 5 minutes
  },
};

// Processing stages with approximate progress ranges
const STAGES = {
  pending: { range: [0, 5], text: '대기 중...' },
  initializing: { range: [5, 15], text: '작업 초기화 중...' },
  analyzing: { range: [15, 30], text: '프롬프트 분석 중...' },
  generating: { range: [30, 85], text: '콘텐츠 생성 중...' },
  finalizing: { range: [85, 95], text: '마무리 작업 중...' },
  completed: { range: [100, 100], text: '완료!' },
};

export interface TaskInfo {
  type: 'text-to-image' | 'text-to-video' | 'image-to-video';
  mode?: 'std' | 'pro';
  duration?: '5' | '10';
  startTime: number; // Unix timestamp in ms
  status: 'submitted' | 'processing' | 'succeed' | 'failed';
}

/**
 * Calculate estimated total time for a task
 */
export function getEstimatedTime(taskInfo: TaskInfo): number {
  const { type, mode = 'std', duration = '5' } = taskInfo;

  if (type === 'text-to-image') {
    return ESTIMATED_TIMES['text-to-image'].default;
  }

  const key = `${mode}-${duration}` as keyof typeof ESTIMATED_TIMES['text-to-video'];
  const times = ESTIMATED_TIMES[type] as typeof ESTIMATED_TIMES['text-to-video'];
  return times[key] || 120;
}

/**
 * Get current stage based on progress
 */
function getStage(progress: number, status: string): { text: string; key: string } {
  if (status === 'succeed') {
    return { text: STAGES.completed.text, key: 'completed' };
  }
  if (status === 'failed') {
    return { text: '생성 실패', key: 'failed' };
  }
  if (status === 'submitted') {
    return { text: STAGES.pending.text, key: 'pending' };
  }

  // Determine stage based on progress
  if (progress < 15) return { text: STAGES.initializing.text, key: 'initializing' };
  if (progress < 30) return { text: STAGES.analyzing.text, key: 'analyzing' };
  if (progress < 85) return { text: STAGES.generating.text, key: 'generating' };
  return { text: STAGES.finalizing.text, key: 'finalizing' };
}

/**
 * Format remaining time as human readable text
 */
function formatRemainingTime(seconds: number): string {
  if (seconds <= 0) return '거의 완료';
  if (seconds < 60) return `약 ${Math.ceil(seconds)}초 남음`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.ceil(seconds % 60);

  if (minutes === 1) {
    return remainingSeconds > 0
      ? `약 1분 ${remainingSeconds}초 남음`
      : '약 1분 남음';
  }

  return `약 ${minutes}분 남음`;
}

/**
 * Calculate progress information for a task
 */
export function calculateProgress(taskInfo: TaskInfo): ProgressInfo {
  const { startTime, status } = taskInfo;
  const now = Date.now();
  const elapsedMs = now - startTime;
  const elapsedTime = Math.floor(elapsedMs / 1000);

  // Handle completed/failed states
  if (status === 'succeed') {
    return {
      progress: 100,
      estimatedTotalTime: elapsedTime,
      elapsedTime,
      estimatedRemainingTime: 0,
      remainingTimeText: '완료!',
      stage: STAGES.completed.text,
      status: 'completed',
    };
  }

  if (status === 'failed') {
    return {
      progress: 0,
      estimatedTotalTime: 0,
      elapsedTime,
      estimatedRemainingTime: 0,
      remainingTimeText: '실패',
      stage: '생성 실패',
      status: 'failed',
    };
  }

  const estimatedTotalTime = getEstimatedTime(taskInfo);

  // Calculate progress with easing (slower at the end to not show 100% before completion)
  let progress: number;
  const linearProgress = (elapsedTime / estimatedTotalTime) * 100;

  if (status === 'submitted') {
    // Still in queue - show minimal progress
    progress = Math.min(linearProgress * 0.5, 10);
  } else {
    // Processing - use easing function to slow down near the end
    // This prevents showing 100% before actual completion
    progress = easeProgress(linearProgress);
  }

  // Cap at 95% until actually complete
  progress = Math.min(progress, 95);

  const estimatedRemainingTime = Math.max(0, estimatedTotalTime - elapsedTime);
  const { text: stage } = getStage(progress, status);

  return {
    progress: Math.round(progress),
    estimatedTotalTime,
    elapsedTime,
    estimatedRemainingTime,
    remainingTimeText: formatRemainingTime(estimatedRemainingTime),
    stage,
    status: status === 'submitted' ? 'pending' : 'processing',
  };
}

/**
 * Easing function for progress - slows down as it approaches 100%
 * Uses ease-out cubic for natural feel
 */
function easeProgress(linear: number): number {
  if (linear >= 100) return 95; // Cap before completion
  if (linear <= 0) return 0;

  const t = linear / 100;
  // Ease-out cubic: 1 - (1 - t)^3
  const eased = 1 - Math.pow(1 - t, 3);

  // Scale to 0-95 range (leaving room for actual completion)
  return eased * 95;
}

/**
 * Create a task tracker for managing multiple tasks
 */
export class TaskTracker {
  private tasks: Map<string, TaskInfo> = new Map();

  /**
   * Start tracking a new task
   */
  startTask(
    taskId: string,
    type: TaskInfo['type'],
    options?: { mode?: 'std' | 'pro'; duration?: '5' | '10' }
  ): void {
    this.tasks.set(taskId, {
      type,
      mode: options?.mode || 'std',
      duration: options?.duration || '5',
      startTime: Date.now(),
      status: 'submitted',
    });
  }

  /**
   * Update task status
   */
  updateStatus(taskId: string, status: TaskInfo['status']): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = status;
    }
  }

  /**
   * Get progress for a task
   */
  getProgress(taskId: string): ProgressInfo | null {
    const task = this.tasks.get(taskId);
    if (!task) return null;
    return calculateProgress(task);
  }

  /**
   * Remove a completed task from tracking
   */
  removeTask(taskId: string): void {
    this.tasks.delete(taskId);
  }

  /**
   * Get all active tasks
   */
  getActiveTasks(): Array<{ taskId: string; progress: ProgressInfo }> {
    const results: Array<{ taskId: string; progress: ProgressInfo }> = [];

    this.tasks.forEach((task, taskId) => {
      if (task.status !== 'succeed' && task.status !== 'failed') {
        results.push({
          taskId,
          progress: calculateProgress(task),
        });
      }
    });

    return results;
  }
}

// Singleton instance for global task tracking
export const globalTaskTracker = new TaskTracker();
