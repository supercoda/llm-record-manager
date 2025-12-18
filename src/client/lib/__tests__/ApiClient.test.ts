import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiClient } from '../ApiClient';
import type { Record } from '@/types/database';
import {StreamEvent} from "@/types/api";

type MockStreamResponse = {
  ok: boolean;
  body: {
    getReader: () => ReadableStreamDefaultReader<Uint8Array>;
  };
};

describe('ApiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getRecordsForPrompt', () => {
    it('should fetch records for a specific prompt', async () => {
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

      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: { records: mockRecords } }),
      } as Response);

      const result = await apiClient.getRecordsForPrompt(5);

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/records/prompts/5',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.records).toEqual(mockRecords);
      }
    });

    it('should handle API errors', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Server error' }),
      } as Response);

      const result = await apiClient.getRecordsForPrompt(5);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Server error');
      }
    });

    it('should handle network errors', async () => {
      vi.mocked(global.fetch).mockRejectedValueOnce(new Error('Network error'));

      const result = await apiClient.getRecordsForPrompt(5);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Network error');
      }
    });
  });

  describe('updateRecord', () => {
    it('should update a record', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const result = await apiClient.updateRecord(1, 'New Title', 'New Body');

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/records/1',
        expect.objectContaining({
          method: 'PUT',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ title: 'New Title', body: 'New Body' }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('should handle update errors', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Validation error' }),
      } as Response);

      const result = await apiClient.updateRecord(1, '', 'Body');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Validation error');
      }
    });
  });

  describe('deleteRecord', () => {
    it('should delete a record', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      } as Response);

      const result = await apiClient.deleteRecord(1);

      expect(global.fetch).toHaveBeenCalledWith(
        '/api/records/1',
        expect.objectContaining({
          method: 'DELETE',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
      expect(result.success).toBe(true);
    });

    it('should handle delete errors', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Record not found' }),
      } as Response);

      const result = await apiClient.deleteRecord(999);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBe('Record not found');
      }
    });
  });

  describe('submitPromptStream', () => {
    it('should stream prompt submission events', async () => {
      const mockReader = {
        read: vi
          .fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"prompt_created","promptId":1}\n\n'),
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode(
              'data: {"type":"record","record":{"id":1,"promptId":1,"title":"Test","body":"Body","isDeleted":0}}\n\n'
            ),
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"type":"complete","promptId":1}\n\n'),
          })
          .mockResolvedValueOnce({ done: true, value: undefined }),
      };

      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        body: {
          getReader: () => mockReader,
        },
      } satisfies MockStreamResponse as Response);

      const events = [];
      const onEvent = (event: StreamEvent) => events.push(event);

      await apiClient.submitPromptStream('Test prompt', onEvent);

      expect(events).toHaveLength(3);
      expect(events[0]).toEqual({ type: 'prompt_created', promptId: 1 });
      expect(events[1].type).toBe('record');
      expect(events[1].record.title).toBe('Test');
      expect(events[2]).toEqual({ type: 'complete', promptId: 1 });
    });

    it('should handle stream errors', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 500,
      } as Response);

      await expect(
        apiClient.submitPromptStream('Test', () => {})
      ).rejects.toThrow('HTTP 500');
    });

    it('should handle missing response body', async () => {
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        body: null,
      } as Response);

      await expect(
        apiClient.submitPromptStream('Test', () => {})
      ).rejects.toThrow('No response body');
    });

    it('should handle malformed JSON in stream', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      const mockReader = {
        read: vi
          .fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {invalid json}\n\n'),
          })
          .mockResolvedValueOnce({ done: true, value: undefined }),
      };

      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        body: {
          getReader: () => mockReader,
        },
      } satisfies MockStreamResponse as Response);

      const events = [];
      await apiClient.submitPromptStream('Test', (event) => events.push(event));

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(events).toHaveLength(0);

      consoleErrorSpy.mockRestore();
    });
  });
});
