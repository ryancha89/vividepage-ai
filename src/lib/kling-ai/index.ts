// ============================================
// VividPage AI - Kling AI Module Exports
// ============================================

export { KlingAIClient, getKlingAIClient } from './client';
export type {
  KlingConfig,
  TextToVideoParams,
  TextToImageParams,
  ImageToVideoParams,
  CameraControl,
  TaskResponse,
  GenerationResult,
} from './client';

export {
  useKlingGeneration,
  usePromptOptimizer,
  useGenerationTasks,
} from './hooks';

export {
  calculateProgress,
  getEstimatedTime,
  TaskTracker,
  globalTaskTracker,
} from './progress';
export type { ProgressInfo, TaskInfo } from './progress';
