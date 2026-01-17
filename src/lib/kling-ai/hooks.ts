'use client';

// ============================================
// VividPage AI - Kling AI React Hooks
// ============================================

import { useState, useCallback, useRef, useEffect } from 'react';
import { useEditorStore } from '@/store/editor-store';
import type { GeneratedAsset, GenerationTask } from '@/types/editor';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// Types
// ============================================

interface GenerationParams {
  type: 'text-to-image' | 'text-to-video' | 'image-to-video';
  prompt: string;
  negativePrompt?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1';
  duration?: 5 | 10;
  mode?: 'std' | 'pro';
  sourceImage?: string; // For image-to-video
}

interface ProgressInfo {
  percentage: number;
  elapsedTime: number;
  estimatedTotalTime: number;
  estimatedRemainingTime: number;
  remainingTimeText: string;
  stage: string;
}

interface GenerationResult {
  url: string;
  thumbnailUrl?: string;
  type: 'image' | 'video';
  duration?: number;
}

interface GenerationCallbacks {
  onComplete?: (result: GenerationResult, params: GenerationParams) => void;
  onError?: (error: string, params: GenerationParams) => void;
}

interface UseKlingGenerationReturn {
  generate: (params: GenerationParams, callbacks?: GenerationCallbacks) => Promise<void>;
  isGenerating: boolean;
  currentTask: GenerationTask | null;
  progressInfo: ProgressInfo | null;
  result: GenerationResult | null;
  error: string | null;
  clearResult: () => void;
}

// ============================================
// useKlingGeneration Hook
// ============================================

export function useKlingGeneration(): UseKlingGenerationReturn {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTask, setCurrentTask] = useState<GenerationTask | null>(null);
  const [progressInfo, setProgressInfo] = useState<ProgressInfo | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { addTask, updateTask, removeTask, addAsset, updateAsset, projectId } = useEditorStore();

  const clearResult = useCallback(() => {
    setResult(null);
  }, []);

  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const generate = useCallback(
    async (params: GenerationParams, callbacks?: GenerationCallbacks) => {
      setIsGenerating(true);
      setError(null);
      setProgressInfo(null);
      setResult(null);

      const taskId = uuidv4();
      const assetId = uuidv4();
      startTimeRef.current = Date.now();

      console.log('='.repeat(50));
      console.log('[Kling] 🚀 Generation Started');
      console.log('[Kling] Type:', params.type);
      console.log('[Kling] Prompt:', params.prompt);
      console.log('[Kling] Task ID (local):', taskId);
      console.log('[Kling] Start Time:', new Date().toISOString());
      console.log('='.repeat(50));

      // Create initial task
      const task: GenerationTask = {
        taskId,
        type: params.type,
        status: 'pending',
        progress: 0,
        createdAt: new Date(),
      };

      setCurrentTask(task);
      addTask(task);

      // Create placeholder asset
      const asset: GeneratedAsset = {
        id: assetId,
        projectId: projectId || '',
        type: params.type === 'text-to-image' ? 'image' : 'video',
        originalPrompt: params.prompt,
        enhancedPrompt: params.prompt,
        url: null,
        thumbnailUrl: null,
        status: 'pending',
        klingTaskId: null,
        metadata: {},
        createdAt: new Date(),
      };

      addAsset(asset);

      try {
        // Determine API endpoint
        let endpoint: string;
        let body: object;

        switch (params.type) {
          case 'text-to-image':
            endpoint = '/api/ai/kling/text-to-image';
            body = {
              prompt: params.prompt,
              negative_prompt: params.negativePrompt,
              aspect_ratio: params.aspectRatio || '16:9',
            };
            break;

          case 'text-to-video':
            endpoint = '/api/ai/kling/text-to-video';
            body = {
              prompt: params.prompt,
              negative_prompt: params.negativePrompt,
              aspect_ratio: params.aspectRatio || '16:9',
              duration: String(params.duration || 5),
              mode: params.mode || 'std',
            };
            break;

          case 'image-to-video':
            endpoint = '/api/ai/kling/image-to-video';
            body = {
              prompt: params.prompt,
              negative_prompt: params.negativePrompt,
              image: params.sourceImage,
              duration: String(params.duration || 5),
              mode: params.mode || 'std',
            };
            break;
        }

        // Send generation request
        console.log('[Kling] 📤 Sending request to:', endpoint);
        console.log('[Kling] Request body:', JSON.stringify(body, null, 2));

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        const data = await response.json();
        console.log('[Kling] 📥 API Response:', response.status, JSON.stringify(data, null, 2));

        if (!response.ok) {
          const errorMsg = data.error || `API Error: ${response.status}`;
          console.error('[Kling] ❌ API Error:', errorMsg);
          throw new Error(errorMsg);
        }

        if (!data.success || !data.taskId) {
          const errorMsg = data.error || 'No task ID returned';
          console.error('[Kling] ❌ No task ID:', errorMsg);
          throw new Error(errorMsg);
        }
        const klingTaskId = data.taskId;
        console.log('[Kling] ✅ Task created - Kling Task ID:', klingTaskId);

        // Update task and asset with Kling task ID
        updateTask(taskId, { status: 'processing' });
        updateAsset(assetId, { klingTaskId, status: 'processing' });

        // Start polling for completion
        const pollInterval = params.type === 'text-to-image' ? 3000 : 5000;
        const maxPolls = params.type === 'text-to-image' ? 60 : 120;
        let pollCount = 0;

        console.log('[Kling] 🔄 Starting polling - interval:', pollInterval, 'ms, max polls:', maxPolls);

        pollingRef.current = setInterval(async () => {
          pollCount++;
          const elapsedSec = Math.floor((Date.now() - startTimeRef.current) / 1000);

          if (pollCount > maxPolls) {
            clearInterval(pollingRef.current!);
            pollingRef.current = null;
            const errorMsg = `Generation timeout after ${elapsedSec}s (${maxPolls} polls)`;
            console.error('[Kling] ⏱️ TIMEOUT:', errorMsg);
            setError(errorMsg);
            setProgressInfo(null);
            updateTask(taskId, { status: 'failed' });
            updateAsset(assetId, { status: 'failed' });
            setIsGenerating(false);
            callbacks?.onError?.(errorMsg, params);
            return;
          }

          try {
            // Build status URL with progress tracking params
            const statusParams = new URLSearchParams({
              taskId: klingTaskId,
              type: params.type,
              startTime: startTimeRef.current.toString(),
              mode: params.mode || 'std',
              duration: String(params.duration || 5),
            });

            const statusResponse = await fetch(`/api/ai/kling/status?${statusParams}`);
            const statusData = await statusResponse.json();

            console.log(`[Kling] 📊 Poll #${pollCount} (${elapsedSec}s) - Status:`, statusData.status, '| URL:', statusData.url || 'N/A');
            console.log('[Kling] Full statusData:', JSON.stringify(statusData, null, 2));

            // Use progress from API if available, fallback to poll-based estimate
            const progress = statusData.progress?.percentage ?? Math.min(Math.round((pollCount / maxPolls) * 90), 90);

            // Update progress info state
            if (statusData.progress) {
              setProgressInfo(statusData.progress);
            }

            if (statusData.status === 'completed') {
              clearInterval(pollingRef.current!);
              pollingRef.current = null;

              console.log('='.repeat(50));
              console.log('[Kling] ✅ GENERATION COMPLETED!');
              console.log('[Kling] URL:', statusData.url);
              console.log('[Kling] Thumbnail:', statusData.thumbnailUrl);
              console.log('[Kling] Duration:', statusData.duration);
              console.log('[Kling] Total Time:', elapsedSec, 'seconds');
              console.log('='.repeat(50));

              if (!statusData.url) {
                const errorMsg = '생성은 완료되었으나 URL을 받지 못했습니다';
                console.error('[Kling] ❌ No URL in completed response!', statusData);
                setError(errorMsg);
                setIsGenerating(false);
                callbacks?.onError?.(errorMsg, params);
                return;
              }

              // Update with final result
              updateTask(taskId, {
                status: 'completed',
                progress: 100,
                result: {
                  url: statusData.url,
                  thumbnailUrl: statusData.thumbnailUrl,
                },
              });

              updateAsset(assetId, {
                status: 'completed',
                url: statusData.url,
                thumbnailUrl: statusData.thumbnailUrl || statusData.url,
                completedAt: new Date(),
                metadata: {
                  duration: statusData.duration,
                },
              });

              setCurrentTask((prev) =>
                prev ? { ...prev, status: 'completed', progress: 100 } : null
              );
              setProgressInfo({
                percentage: 100,
                elapsedTime: elapsedSec,
                estimatedTotalTime: 0,
                estimatedRemainingTime: 0,
                remainingTimeText: '완료!',
                stage: '완료!',
              });

              // Set the result for UI display
              const generationResult: GenerationResult = {
                url: statusData.url,
                thumbnailUrl: statusData.thumbnailUrl,
                type: params.type === 'text-to-image' ? 'image' : 'video',
                duration: statusData.duration,
              };

              console.log('[Kling] 🎯 Setting result state:', generationResult);
              setResult(generationResult);
              setIsGenerating(false);
              console.log('[Kling] 🎯 States updated - isGenerating: false, result set');

              // Call completion callback
              callbacks?.onComplete?.(generationResult, params);
              console.log('[Kling] 🎯 Callback called');

            } else if (statusData.status === 'failed') {
              clearInterval(pollingRef.current!);
              pollingRef.current = null;

              const errorMsg = statusData.error || 'Generation failed';
              console.error('='.repeat(50));
              console.error('[Kling] ❌ GENERATION FAILED!');
              console.error('[Kling] Error:', errorMsg);
              console.error('[Kling] Full response:', JSON.stringify(statusData, null, 2));
              console.error('='.repeat(50));

              setError(errorMsg);
              setProgressInfo(null);
              updateTask(taskId, { status: 'failed' });
              updateAsset(assetId, { status: 'failed' });
              setIsGenerating(false);

              // Call error callback
              callbacks?.onError?.(errorMsg, params);

            } else {
              // Still processing
              updateTask(taskId, { progress });
              setCurrentTask((prev) => (prev ? { ...prev, progress } : null));
            }
          } catch (pollError) {
            console.error('[Kling] ⚠️ Polling error:', pollError);
          }
        }, pollInterval);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error('='.repeat(50));
        console.error('[Kling] ❌ GENERATION ERROR!');
        console.error('[Kling] Error:', errorMsg);
        console.error('='.repeat(50));

        setError(errorMsg);
        updateTask(taskId, { status: 'failed' });
        updateAsset(assetId, { status: 'failed' });
        setIsGenerating(false);

        // Call error callback
        callbacks?.onError?.(errorMsg, params);
      }
    },
    [addTask, updateTask, addAsset, updateAsset, projectId]
  );

  return {
    generate,
    isGenerating,
    currentTask,
    progressInfo,
    result,
    error,
    clearResult,
  };
}

// ============================================
// usePromptOptimizer Hook
// ============================================

interface UsePromptOptimizerReturn {
  optimize: (prompt: string, context?: string) => Promise<string>;
  isOptimizing: boolean;
  error: string | null;
}

export function usePromptOptimizer(): UsePromptOptimizerReturn {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const optimize = useCallback(async (prompt: string, context?: string): Promise<string> => {
    setIsOptimizing(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/prompt/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, context }),
      });

      if (!response.ok) {
        throw new Error('Failed to optimize prompt');
      }

      const data = await response.json();
      return data.enhancedPrompt;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return prompt; // Return original prompt on error
    } finally {
      setIsOptimizing(false);
    }
  }, []);

  return { optimize, isOptimizing, error };
}

// ============================================
// useGenerationTasks Hook
// ============================================

export function useGenerationTasks() {
  const activeTasks = useEditorStore((state) => state.activeTasks);
  const assets = useEditorStore((state) => state.assets);

  const pendingTasks = activeTasks.filter(
    (t) => t.status === 'pending' || t.status === 'processing'
  );

  const completedTasks = activeTasks.filter((t) => t.status === 'completed');

  const failedTasks = activeTasks.filter((t) => t.status === 'failed');

  const recentAssets = assets
    .filter((a) => a.status === 'completed')
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 20);

  return {
    activeTasks,
    pendingTasks,
    completedTasks,
    failedTasks,
    recentAssets,
    hasPendingTasks: pendingTasks.length > 0,
  };
}

export default useKlingGeneration;
