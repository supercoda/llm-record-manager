import { describe, it, expect, beforeEach } from 'vitest';
import { MockProvider } from '@/server/llm';

describe('MockProvider', () => {
  let provider: MockProvider;

  beforeEach(() => {
    provider = new MockProvider();
  });

  describe('generateRecordsStream', () => {
    it('should generate records with title and body fields', async () => {
      const records = [];

      for await (const record of provider.generateRecordsStream('Test prompt')) {
        records.push(record);
      }

      records.forEach((record) => {
        expect(record).toHaveProperty('title');
        expect(record).toHaveProperty('body');
        expect(typeof record.title).toBe('string');
        expect(typeof record.body).toBe('string');
      });
    });
  });
});
