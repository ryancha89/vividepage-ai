// ============================================
// VividPage AI - Kling AI API Client
// ============================================
//
// Kling AI API Documentation Reference:
// - Base URL: https://api.klingai.com
// - Authentication: JWT Token (Access Key + Secret Key)
// - Video Generation: POST /v1/videos/text2video, /v1/videos/image2video
// - Image Generation: POST /v1/images/generations
// - Task Query: GET /v1/videos/text2video/{task_id}
// ============================================

import crypto from 'crypto';

// ============================================
// Types
// ============================================

export interface KlingConfig {
  accessKey: string;
  secretKey: string;
  baseUrl?: string;
}

export interface TextToVideoParams {
  prompt: string;
  negative_prompt?: string;
  cfg_scale?: number; // 0-1, default 0.5
  mode?: 'std' | 'pro'; // standard or professional mode
  aspect_ratio?: '16:9' | '9:16' | '1:1';
  duration?: '5' | '10'; // seconds
  camera_control?: CameraControl;
  model?: string; // kling-v1, kling-v1-5, kling-v1-6, kling-v2, kling-v2-1, kling-v2-5-turbo, kling-v2-6
}

export interface ImageToVideoParams {
  prompt: string;
  negative_prompt?: string;
  image: string; // Base64 or URL
  image_tail?: string; // End frame image (optional)
  cfg_scale?: number;
  mode?: 'std' | 'pro';
  duration?: '5' | '10';
  model?: string; // kling-v1, kling-v1-5, kling-v1-6, kling-v2, kling-v2-1, kling-v2-5-turbo, kling-v2-6
}

export interface TextToImageParams {
  prompt: string;
  negative_prompt?: string;
  n?: number; // Number of images (1-9)
  aspect_ratio?: '16:9' | '9:16' | '1:1' | '4:3' | '3:4' | '2:3' | '3:2';
  model?: string;
  image_fidelity?: number; // 0-1
}

export interface CameraControl {
  type: 'simple' | 'custom';
  config?: {
    horizontal?: number; // -10 to 10
    vertical?: number; // -10 to 10
    zoom?: number; // -10 to 10
    tilt?: number; // -10 to 10
    pan?: number; // -10 to 10
    roll?: number; // -10 to 10
  };
}

export interface TaskResponse {
  code: number;
  message: string;
  request_id: string;
  data: {
    task_id: string;
    task_status: 'submitted' | 'processing' | 'succeed' | 'failed';
    task_status_msg?: string;
    created_at: number;
    updated_at: number;
    task_result?: {
      videos?: Array<{
        id: string;
        url: string;
        duration: string;
      }>;
      images?: Array<{
        index: number;
        url: string;
      }>;
    };
  };
}

export interface GenerationResult {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: {
    url: string;
    thumbnailUrl?: string;
    duration?: number;
  };
  error?: string;
}

// ============================================
// JWT Token Generation
// ============================================

function generateJwtToken(accessKey: string, secretKey: string): string {
  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: accessKey,
    exp: now + 1800, // 30 minutes expiration
    nbf: now - 5, // Valid 5 seconds before
  };

  const base64UrlEncode = (data: object): string => {
    return Buffer.from(JSON.stringify(data))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
  };

  const headerEncoded = base64UrlEncode(header);
  const payloadEncoded = base64UrlEncode(payload);

  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(`${headerEncoded}.${payloadEncoded}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${headerEncoded}.${payloadEncoded}.${signature}`;
}

// ============================================
// Kling AI Client Class
// ============================================

export class KlingAIClient {
  private accessKey: string;
  private secretKey: string;
  private baseUrl: string;

  constructor(config: KlingConfig) {
    this.accessKey = config.accessKey;
    this.secretKey = config.secretKey;
    this.baseUrl = config.baseUrl || 'https://api.klingai.com';
  }

  private getAuthHeaders(): HeadersInit {
    const token = generateJwtToken(this.accessKey, this.secretKey);
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    body?: object
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = this.getAuthHeaders();

    const options: RequestInit = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Kling AI API Error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  // ========================================
  // Text to Video Generation
  // ========================================

  async createTextToVideo(params: TextToVideoParams): Promise<TaskResponse> {
    const body = {
      prompt: params.prompt,
      negative_prompt: params.negative_prompt || '',
      cfg_scale: params.cfg_scale ?? 0.5,
      mode: params.mode || 'std',
      aspect_ratio: params.aspect_ratio || '16:9',
      duration: params.duration || '5',
      camera_control: params.camera_control,
      model: params.model || 'kling-v2', // V2 모델 (최신)
    };

    return this.request<TaskResponse>('/v1/videos/text2video', 'POST', body);
  }

  async getTextToVideoTask(taskId: string): Promise<TaskResponse> {
    return this.request<TaskResponse>(`/v1/videos/text2video/${taskId}`, 'GET');
  }

  // ========================================
  // Image to Video Generation
  // ========================================

  async createImageToVideo(params: ImageToVideoParams): Promise<TaskResponse> {
    const body = {
      prompt: params.prompt,
      negative_prompt: params.negative_prompt || '',
      image: params.image,
      image_tail: params.image_tail,
      cfg_scale: params.cfg_scale ?? 0.5,
      mode: params.mode || 'std',
      duration: params.duration || '5',
      model: params.model || 'kling-v2', // V2 모델 (최신)
    };

    return this.request<TaskResponse>('/v1/videos/image2video', 'POST', body);
  }

  async getImageToVideoTask(taskId: string): Promise<TaskResponse> {
    return this.request<TaskResponse>(`/v1/videos/image2video/${taskId}`, 'GET');
  }

  // ========================================
  // Text to Image Generation
  // ========================================

  async createTextToImage(params: TextToImageParams): Promise<TaskResponse> {
    const body = {
      prompt: params.prompt,
      negative_prompt: params.negative_prompt || '',
      n: params.n || 1,
      aspect_ratio: params.aspect_ratio || '16:9',
      model: params.model || 'kling-v2', // V2 모델 ($0.014/image)
      image_fidelity: params.image_fidelity,
    };

    return this.request<TaskResponse>('/v1/images/generations', 'POST', body);
  }

  async getImageTask(taskId: string): Promise<TaskResponse> {
    return this.request<TaskResponse>(`/v1/images/generations/${taskId}`, 'GET');
  }

  // ========================================
  // Polling Helper
  // ========================================

  async pollTaskUntilComplete(
    taskId: string,
    taskType: 'text2video' | 'image2video' | 'image',
    options: {
      maxAttempts?: number;
      intervalMs?: number;
      onProgress?: (status: string, progress: number) => void;
    } = {}
  ): Promise<GenerationResult> {
    const { maxAttempts = 120, intervalMs = 5000, onProgress } = options;

    let attempts = 0;

    while (attempts < maxAttempts) {
      attempts++;

      let response: TaskResponse;

      switch (taskType) {
        case 'text2video':
          response = await this.getTextToVideoTask(taskId);
          break;
        case 'image2video':
          response = await this.getImageToVideoTask(taskId);
          break;
        case 'image':
          response = await this.getImageTask(taskId);
          break;
      }

      const { task_status, task_result, task_status_msg } = response.data;

      // Calculate progress (approximate)
      const progress = task_status === 'succeed'
        ? 100
        : task_status === 'processing'
          ? Math.min(90, (attempts / maxAttempts) * 100)
          : 0;

      onProgress?.(task_status, progress);

      switch (task_status) {
        case 'succeed':
          const resultUrl = task_result?.videos?.[0]?.url || task_result?.images?.[0]?.url;
          return {
            taskId,
            status: 'completed',
            progress: 100,
            result: resultUrl
              ? {
                  url: resultUrl,
                  duration: task_result?.videos?.[0]?.duration
                    ? parseFloat(task_result.videos[0].duration)
                    : undefined,
                }
              : undefined,
          };

        case 'failed':
          return {
            taskId,
            status: 'failed',
            progress: 0,
            error: task_status_msg || 'Generation failed',
          };

        case 'submitted':
        case 'processing':
          // Continue polling
          await new Promise((resolve) => setTimeout(resolve, intervalMs));
          break;
      }
    }

    return {
      taskId,
      status: 'failed',
      progress: 0,
      error: 'Timeout: Generation took too long',
    };
  }
}

// ============================================
// Factory Function
// ============================================

let clientInstance: KlingAIClient | null = null;

export function getKlingAIClient(): KlingAIClient {
  if (!clientInstance) {
    const accessKey = process.env.KLING_ACCESS_KEY;
    const secretKey = process.env.KLING_SECRET_KEY;

    if (!accessKey || !secretKey) {
      throw new Error('Kling AI credentials not configured');
    }

    clientInstance = new KlingAIClient({ accessKey, secretKey });
  }

  return clientInstance;
}

export default KlingAIClient;
