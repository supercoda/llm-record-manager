import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PromptService } from '../PromptService';
import { db } from '@/server/db/client';
import { getLLMProviderFromEnv } from '@/server/llm';
import type { LLMRecord } from '@/types/llm';
import {
  InsertQueryBuilder,
  SelectWithLimitQueryBuilder,
} from "@/server/services/__tests__/helper-types";

vi.mock('@/server/db/client', () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('@/server/llm', () => ({
  getLLMProviderFromEnv: vi.fn(),
}));

describe('PromptService', () => {
  let promptService: PromptService;

  beforeEach(() => {
    vi.clearAllMocks();
    promptService = new PromptService();
  });

  describe('createPromptStreaming', () => {
    it('should yield prompt_created, records, and complete events', async () => {
      const mockLLMRecords: LLMRecord[] = [
        { title: 'Record 1', body: 'Body 1' },
        { title: 'Record 2', body: 'Body 2' },
      ];

      const mockProvider = {
        generateRecordsStream: vi.fn().mockImplementation(async function* () {
          for (const record of mockLLMRecords) {
            yield record;
          }
        }),
      };

      vi.mocked(getLLMProviderFromEnv).mockReturnValue(mockProvider);

      vi.mocked(db.delete);

      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi
            .fn()
            .mockResolvedValueOnce([{ id: 1, content: 'Test prompt' }])
            .mockResolvedValueOnce([
              {
                id: 1,
                promptId: 1,
                title: 'Record 1',
                body: 'Body 1',
                isDeleted: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ])
            .mockResolvedValueOnce([
              {
                id: 2,
                promptId: 1,
                title: 'Record 2',
                body: 'Body 2',
                isDeleted: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ]),
        }),
      } satisfies InsertQueryBuilder);

      const events = [];
      for await (const event of promptService.createPromptStreaming('Test prompt')) {
        events.push(event);
      }

      expect(events).toHaveLength(4);
      expect(events[0]).toEqual({ type: 'prompt_created', promptId: 1 });
      expect(events[1].type).toBe('record');
      expect(events[2].type).toBe('record');
      expect(events[3]).toEqual({ type: 'complete', promptId: 1 });
    });

    it('should delete all existing prompts and records before creating new ones', async () => {

      const mockProvider = {
        generateRecordsStream: vi.fn().mockImplementation(async function* () {
          yield { title: 'Record', body: 'Body' };
        }),
      };

      vi.mocked(getLLMProviderFromEnv).mockReturnValue(mockProvider);

      vi.mocked(db.delete);

      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi
            .fn()
            .mockResolvedValueOnce([{ id: 1 }])
            .mockResolvedValueOnce([
              {
                id: 1,
                promptId: 1,
                title: 'Record',
                body: 'Body',
                isDeleted: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
              },
            ]),
        }),
      } satisfies InsertQueryBuilder);

      const events = [];
      for await (const event of promptService.createPromptStreaming('Test')) {
        events.push(event);
      }

      expect(db.delete).toHaveBeenCalledTimes(2);
    });

    it('should yield error event when LLM provider throws error', async () => {
      const mockProvider = {
        generateRecordsStream: vi.fn().mockImplementation(async function* () {
          throw new Error('LLM Provider error');
        }),
      };

      vi.mocked(getLLMProviderFromEnv).mockReturnValue(mockProvider);

      vi.mocked(db.delete);

      vi.mocked(db.insert).mockReturnValue({
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 1 }]),
        }),
      } satisfies InsertQueryBuilder);

      const events = [];
      for await (const event of promptService.createPromptStreaming('Test')) {
        events.push(event);
      }

      expect(events[events.length - 1]).toEqual({
        type: 'error',
        error: 'LLM Provider error',
      });
    });
  });

  describe('getCurrentPrompt', () => {
    it('should return the first prompt from database', async () => {
      const mockPrompt = {
        id: 1,
        content: 'Test prompt',
        isDeleted: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([mockPrompt]),
        }),
      } satisfies SelectWithLimitQueryBuilder);

      const result = await promptService.getCurrentPrompt();

      expect(result).toEqual(mockPrompt);
    });

    it('should return null when no prompts exist', async () => {
      vi.mocked(db.select).mockReturnValue({
        from: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue([]),
        }),
      } satisfies SelectWithLimitQueryBuilder);

      const result = await promptService.getCurrentPrompt();

      expect(result).toBeNull();
    });
  });
});
