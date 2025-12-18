import { NextResponse } from 'next/server';
import { promptService } from '@/server/services/PromptService';

export async function GET() {
  try {
    const prompt = await promptService.getCurrentPrompt();

    return NextResponse.json({
      success: true,
      data: { prompt },
    });
  } catch (error) {
    console.error('Error in GET /api/prompts:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch prompt',
      },
      { status: 500 }
    );
  }
}
