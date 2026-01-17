// ============================================
// VividPage AI - Task Status API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getKlingAIClient } from '@/lib/kling-ai/client';
import { globalTaskTracker, calculateProgress, type TaskInfo } from '@/lib/kling-ai/progress';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('taskId');
    const type = searchParams.get('type');
    const startTime = searchParams.get('startTime'); // Optional: for progress calculation
    const mode = searchParams.get('mode') as 'std' | 'pro' | null;
    const duration = searchParams.get('duration') as '5' | '10' | null;

    console.log('[status API] 📥 Request:', { taskId, type, mode, duration });

    if (!taskId) {
      console.log('[status API] ❌ Missing taskId');
      return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
    }

    if (!type || !['text-to-image', 'text-to-video', 'image-to-video'].includes(type)) {
      console.log('[status API] ❌ Invalid type:', type);
      return NextResponse.json(
        { error: 'Valid type is required (text-to-image, text-to-video, image-to-video)' },
        { status: 400 }
      );
    }

    const client = getKlingAIClient();

    let response;

    switch (type) {
      case 'text-to-video':
        response = await client.getTextToVideoTask(taskId);
        break;
      case 'image-to-video':
        response = await client.getImageToVideoTask(taskId);
        break;
      case 'text-to-image':
        response = await client.getImageTask(taskId);
        break;
    }

    if (!response || response.code !== 0) {
      return NextResponse.json(
        { error: response?.message || 'Failed to get task status' },
        { status: 500 }
      );
    }

    const { task_status, task_status_msg, task_result } = response.data;
    console.log('[status API] 📊 Kling response:');
    console.log('[status API]   - task_status:', task_status);
    console.log('[status API]   - task_status_msg:', task_status_msg);
    console.log('[status API]   - task_result:', JSON.stringify(task_result, null, 2));

    // Map Kling status to our status
    let status: 'pending' | 'processing' | 'completed' | 'failed';
    switch (task_status) {
      case 'succeed':
        status = 'completed';
        break;
      case 'failed':
        status = 'failed';
        break;
      case 'submitted':
        status = 'pending';
        break;
      case 'processing':
      default:
        status = 'processing';
    }

    // Extract result URL
    let url: string | null = null;
    let thumbnailUrl: string | null = null;
    let videoDuration: number | null = null;

    if (task_result) {
      if (task_result.videos && task_result.videos.length > 0) {
        url = task_result.videos[0].url;
        videoDuration = parseFloat(task_result.videos[0].duration);
        // Use first frame as thumbnail (could be extracted separately)
        thumbnailUrl = url;
      } else if (task_result.images && task_result.images.length > 0) {
        url = task_result.images[0].url;
        thumbnailUrl = url;
      }
    }

    // Calculate progress information
    let progressInfo = null;
    if (startTime && type) {
      const taskInfo: TaskInfo = {
        type: type as TaskInfo['type'],
        mode: mode || 'std',
        duration: duration || '5',
        startTime: parseInt(startTime, 10),
        status: task_status,
      };
      progressInfo = calculateProgress(taskInfo);
    }

    const responseData = {
      taskId,
      status,
      url,
      thumbnailUrl,
      duration: videoDuration,
      error: status === 'failed' ? task_status_msg : undefined,
      // Progress tracking info
      progress: progressInfo ? {
        percentage: progressInfo.progress,
        elapsedTime: progressInfo.elapsedTime,
        estimatedTotalTime: progressInfo.estimatedTotalTime,
        estimatedRemainingTime: progressInfo.estimatedRemainingTime,
        remainingTimeText: progressInfo.remainingTimeText,
        stage: progressInfo.stage,
      } : undefined,
    };

    console.log('[status API] 📤 Response:', JSON.stringify(responseData, null, 2));

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
