import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RecordService } from '../RecordService';
import { db } from '@/server/db/client';
import type { Record } from '@/types/database';
import {
    DeleteQueryBuilder,
    SelectQueryBuilder,
    SelectWithWhereQueryBuilder,
    UpdateQueryBuilder
} from "@/server/services/__tests__/helper-types";

vi.mock('@/server/db/client', () => ({
  db: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('RecordService', () => {
  let recordService: RecordService;

  beforeEach(() => {
    vi.clearAllMocks();
    recordService = new RecordService();
  });

  describe('getAllRecords', () => {
    it('should return all records from database', async () => {
      const mockRecords: Record[] = [
        {
          id: 1,
          promptId: 1,
          title: 'Record 1',
          body: 'Body 1',
          isDeleted: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 2,
          promptId: 1,
          title: 'Record 2',
          body: 'Body 2',
          isDeleted: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockResolvedValue(mockRecords),
      } satisfies SelectQueryBuilder);

      const result = await recordService.getAllRecords();

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockRecords);
    });

    it('should return empty array when no records exist', async () => {
      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockResolvedValue([]),
      } satisfies SelectQueryBuilder);

      const result = await recordService.getAllRecords();

      expect(result).toEqual([]);
    });
  });

  describe('getAllRecordsForPrompt', () => {
    it('should return records for a specific prompt ID', async () => {
      const mockRecords: Record[] = [
        {
          id: 1,
          promptId: 5,
          title: 'Record 1',
          body: 'Body 1',
          isDeleted: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(mockRecords),
        }),
      } satisfies SelectWithWhereQueryBuilder);

      const result = await recordService.getAllRecordsForPrompt(5);

      expect(db.select).toHaveBeenCalled();
      expect(result).toEqual(mockRecords);
    });

    it('should return empty array when no records exist for prompt', async () => {
      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      } satisfies SelectWithWhereQueryBuilder);

      const result = await recordService.getAllRecordsForPrompt(999);

      expect(result).toEqual([]);
    });
  });

  describe('updateRecord', () => {
    it('should update record with new title and body', async () => {
      const now = new Date();
      vi.setSystemTime(now);

      vi.mocked(db.update).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue(undefined),
        }),
      } satisfies UpdateQueryBuilder);

      await recordService.updateRecord(1, 'New Title', 'New Body');

      expect(db.update).toHaveBeenCalled();
    });

    it('should handle update errors', async () => {
      vi.mocked(db.update).mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockRejectedValue(new Error('Update failed')),
        }),
      } satisfies UpdateQueryBuilder);

      await expect(recordService.updateRecord(1, 'Title', 'Body')).rejects.toThrow(
        'Update failed'
      );
    });
  });

  describe('deleteRecord', () => {
    it('should delete record by ID', async () => {
      vi.mocked(db.delete).mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      } satisfies DeleteQueryBuilder);

      await recordService.deleteRecord(1);

      expect(db.delete).toHaveBeenCalled();
    });

    it('should handle delete errors', async () => {
      vi.mocked(db.delete).mockReturnValue({
        where: vi.fn().mockRejectedValue(new Error('Delete failed')),
      } satisfies DeleteQueryBuilder);

      await expect(recordService.deleteRecord(1)).rejects.toThrow('Delete failed');
    });
  });
});
