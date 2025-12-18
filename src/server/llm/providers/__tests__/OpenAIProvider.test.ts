import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OpenAIProvider } from '@/server/llm';

const mockCreate = vi.fn();

vi.mock('openai', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: mockCreate,
        },
      },
    })),
  };
});

type MockOpenAIResponse = {
  choices: {
    delta: {
      content: string;
    };
  }[];
}

describe('OpenAIProvider', () => {
  let provider: OpenAIProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    provider = new OpenAIProvider('test-api-key', 'gpt-4o-mini');
  });

  describe('generateRecordsStream', () => {
      function setupProviderResponse(mockStream: MockOpenAIResponse[]) {
          mockCreate.mockReturnValue({
              [Symbol.asyncIterator]: async function* () {
                  for (const chunk of mockStream) {
                      yield chunk;
                  }
              },
          });
      }

    it('should parse and yield records from stream', async () => {
      setupProviderResponse([
        {
          choices: [
            {
              delta: {
                content: '---RECORD---\n{"title": "Test Title", "body": "Test Body"}\n---END---\n',
              },
            },
          ],
        },
      ]);

      const records = [];

      for await (const record of provider.generateRecordsStream('Test prompt')) {
        records.push(record);
      }

      expect(records).toHaveLength(1);
      expect(records[0]).toEqual({
        title: 'Test Title',
        body: 'Test Body',
      });
    });

    it('should parse multiple records from stream', async () => {
        setupProviderResponse([
        {
          choices: [
            {
              delta: {
                content:
                  '---RECORD---\n{"title": "Record 1", "body": "Body 1"}\n---END---\n---RECORD---\n{"title": "Record 2", "body": "Body 2"}\n---END---\n',
              },
            },
          ],
        },
      ]);

      const records = [];

      for await (const record of provider.generateRecordsStream('Test prompt')) {
        records.push(record);
      }

      expect(records).toHaveLength(2);
      expect(records[0].title).toBe('Record 1');
      expect(records[1].title).toBe('Record 2');
    });

    it('should handle records split across chunks', async () => {
      setupProviderResponse([
        {
          choices: [{ delta: { content: '---RECORD---\n{"title": "Test",' } }],
        },
        {
          choices: [{ delta: { content: ' "body": "Content"}\n---END---\n' } }],
        },
      ]);

      const records = [];

      for await (const record of provider.generateRecordsStream('Test')) {
        records.push(record);
      }

      expect(records).toHaveLength(1);
      expect(records[0].title).toBe('Test');
      expect(records[0].body).toBe('Content');
    });

    it('should skip malformed JSON records', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      setupProviderResponse([
        {
          choices: [
            {
              delta: {
                content:
                  '---RECORD---\n{invalid json}\n---END---\n---RECORD---\n{"title": "Valid", "body": "Record"}\n---END---\n',
              },
            },
          ],
        },
      ]);

      const records = [];

      for await (const record of provider.generateRecordsStream('Test')) {
        records.push(record);
      }

      expect(records).toHaveLength(1);
      expect(records[0].title).toBe('Valid');
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should handle empty chunks', async () => {
      setupProviderResponse([
        {
          choices: [{ delta: { content: '' } }],
        },
        {
          choices: [
            {
              delta: {
                content: '---RECORD---\n{"title": "Test", "body": "Body"}\n---END---\n',
              },
            },
          ],
        },
      ]);

      const records = [];

      for await (const record of provider.generateRecordsStream('Test')) {
        records.push(record);
      }

      expect(records).toHaveLength(1);
    });
  });
});
