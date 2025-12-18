import {NextRequest, NextResponse} from 'next/server';
import { recordService } from '@/server/services/RecordService';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const promptId = parseInt(id, 10);

        if (isNaN(promptId)) {
            return NextResponse.json(
                { success: false, error: 'Invalid prompts ID' },
                { status: 400 }
            );
        }

        const records = await recordService.getAllRecordsForPrompt(promptId);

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
