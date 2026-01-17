// ============================================
// VividPage AI - Text to Image API Route
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getKlingAIClient } from '@/lib/kling-ai/client';
import { z } from 'zod';

// Request validation schema
const requestSchema = z.object({
  prompt: z.string().min(1).max(2500),
  negative_prompt: z.string().max(2500).optional(),
  n: z.number().min(1).max(9).optional(),
  aspect_ratio: z.enum(['16:9', '9:16', '1:1', '4:3', '3:4', '2:3', '3:2']).optional(),
  model: z.string().optional(),
  image_fidelity: z.number().min(0).max(1).optional(),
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

    // Create image generation task
    const response = await client.createTextToImage({
      prompt: params.prompt,
      negative_prompt: params.negative_prompt,
      n: params.n,
      aspect_ratio: params.aspect_ratio,
      model: params.model,
      image_fidelity: params.image_fidelity,
    });

    if (response.code !== 0) {
      return NextResponse.json(
        { error: response.message || 'Failed to create image task' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      taskId: response.data.task_id,
      status: response.data.task_status,
      message: 'Image generation started',
    });
  } catch (error) {
    console.error('Text-to-image error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
