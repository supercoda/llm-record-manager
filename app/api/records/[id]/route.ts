import { NextRequest, NextResponse } from 'next/server';
import { recordService } from '@/server/services/RecordService';
import { z } from 'zod';

const updateRecordSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  body: z.string().min(1, 'Body is required'),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = parseInt(id, 10);

    if (isNaN(recordId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid record ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { title, body: recordBody } = updateRecordSchema.parse(body);

    await recordService.updateRecord(recordId, title, recordBody);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in PUT /api/records/[id]:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update record',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = parseInt(id, 10);

    if (isNaN(recordId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid record ID' },
        { status: 400 }
      );
    }

    await recordService.deleteRecord(recordId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in DELETE /api/records/[id]:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete record',
      },
      { status: 500 }
    );
  }
}
