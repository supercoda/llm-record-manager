import { NextResponse } from 'next/server';
import { recordService } from '@/server/services/RecordService';

export async function GET() {
  try {
    const records = await recordService.getAllRecords();

    return NextResponse.json({
      success: true,
      data: { records },
    });
  } catch (error) {
    console.error('Error in GET /api/records:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch records',
      },
      { status: 500 }
    );
  }
}
