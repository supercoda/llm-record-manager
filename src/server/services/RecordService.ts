import { db } from '@/server/db/client';
import {records} from '@/server/db/schema';
import type { Record } from '@/types/database';
import { eq } from 'drizzle-orm';

export class RecordService {
  async getAllRecords(): Promise<Record[]> {
    return db.select().from(records);
  }

  async getAllRecordsForPrompt(id: number): Promise<Record[]> {
    return db.select().from(records).where(eq(records.promptId, id));
  }

  async updateRecord(id: number, title: string, body: string): Promise<void> {
    await db
      .update(records)
      .set({
        title,
        body,
        updatedAt: new Date(),
      })
      .where(eq(records.id, id));
  }

  async deleteRecord(id: number): Promise<void> {
    await db.delete(records).where(eq(records.id, id));
  }
}

export const recordService = new RecordService();
