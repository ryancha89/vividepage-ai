// ============================================
// VividPage AI - Image to Video API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getKlingAIClient } from '@/lib/kling-ai/client';
import { z } from 'zod';

// Request validation schema
const requestSchema = z.object({
  prompt: z.string().min(1).max(2500),
  negative_prompt: z.string().max(2500).optional(),
  image: z.string().min(1), // Base64 or URL
  image_tail: z.string().optional(), // End frame image
  cfg_scale: z.number().min(0).max(1).optional(),
  mode: z.enum(['std', 'pro']).optional(),
  duration: z.enum(['5', '10']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request
    const validationResult = requestSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const params = validationResult.data;

    // Initialize Kling AI client
    const client = getKlingAIClient();

    // Create image-to-video generation task
    const response = await client.createImageToVideo({
      prompt: params.prompt,
      negative_prompt: params.negative_prompt,
      image: params.image,
      image_tail: params.image_tail,
      cfg_scale: params.cfg_scale,
      mode: params.mode,
      duration: params.duration,
    });

    if (response.code !== 0) {
      return NextResponse.json(
        { error: response.message || 'Failed to create video task' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      taskId: response.data.task_id,
      status: response.data.task_status,
      message: 'Image-to-video generation started',
    });
  } catch (error) {
    console.error('Image-to-video error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
