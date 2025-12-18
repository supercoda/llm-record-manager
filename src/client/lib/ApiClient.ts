import type { Record } from '@/types/database';
import {ApiResponse, Records, StreamEvent} from '@/types/api';

export class ApiClient {
  private async request<T>(
    url: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}`,
        };
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async getRecordsForPrompt(id: number): Promise<ApiResponse<Records>> {
    return this.request<{ records: Record[] }>(`/api/records/prompts/${id}`);
  }

  async updateRecord(id: number, title: string, body: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/records/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, body }),
    });
  }

  async deleteRecord(id: number): Promise<ApiResponse<void>> {
    return this.request<void>(`/api/records/${id}`, {
      method: 'DELETE',
    });
  }

  async submitPromptStream(
    content: string,
    onEvent: (event: StreamEvent) => void
  ): Promise<void> {
    const response = await fetch('/api/prompts/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    if (!response.body) {
      throw new Error('No response body');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = line.slice(6);
            const event = JSON.parse(data) as StreamEvent;
            onEvent(event);
          } catch (error) {
            console.error('Failed to parse stream event:', error);
          }
        }
      }
    }
  }
}

export const apiClient = new ApiClient();
