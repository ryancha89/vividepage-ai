// ============================================
// VividPage AI - Text to Video API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getKlingAIClient } from '@/lib/kling-ai/client';
import { z } from 'zod';

// Request validation schema
const requestSchema = z.object({
  prompt: z.string().min(1).max(2500),
  negative_prompt: z.string().max(2500).optional(),
  cfg_scale: z.number().min(0).max(1).optional(),
  mode: z.enum(['std', 'pro']).optional(),
  aspect_ratio: z.enum(['16:9', '9:16', '1:1']).optional(),
  duration: z.enum(['5', '10']).optional(),
  camera_control: z
    .object({
      type: z.enum(['simple', 'custom']),
      config: z
        .object({
          horizontal: z.number().min(-10).max(10).optional(),
          vertical: z.number().min(-10).max(10).optional(),
          zoom: z.number().min(-10).max(10).optional(),
          tilt: z.number().min(-10).max(10).optional(),
          pan: z.number().min(-10).max(10).optional(),
          roll: z.number().min(-10).max(10).optional(),
        })
        .optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('[text-to-video] Request body:', body);

    // Validate request
    const validationResult = requestSchema.safeParse(body);
    if (!validationResult.success) {
      console.log('[text-to-video] Validation failed:', validationResult.error.errors);
      return NextResponse.json(
        { error: 'Invalid request', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const params = validationResult.data;
    console.log('[text-to-video] Validated params:', params);

    // Initialize Kling AI client
    const client = getKlingAIClient();
    console.log('[text-to-video] Client initialized');

    // Create video generation task
    console.log('[text-to-video] Calling Kling API...');
    const response = await client.createTextToVideo({
      prompt: params.prompt,
      negative_prompt: params.negative_prompt,
      cfg_scale: params.cfg_scale,
      mode: params.mode,
      aspect_ratio: params.aspect_ratio,
      duration: params.duration,
      camera_control: params.camera_control,
    });
    console.log('[text-to-video] Kling API response:', JSON.stringify(response, null, 2));

    if (response.code !== 0) {
      console.log('[text-to-video] Kling API error:', response.message);
      return NextResponse.json(
        { error: response.message || 'Failed to create video task' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      taskId: response.data.task_id,
      status: response.data.task_status,
      message: 'Video generation started',
    });
  } catch (error) {
    console.error('Text-to-video error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
