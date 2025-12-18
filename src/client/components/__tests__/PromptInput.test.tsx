import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PromptInput } from '../PromptInput';
import { apiClient } from '@/client/lib/ApiClient';
import {StreamingRecordsProps} from "@/client/components/StreamingRecords";

vi.mock('@/client/lib/ApiClient', () => ({
  apiClient: {
    submitPromptStream: vi.fn(),
    getRecordsForPrompt: vi.fn(),
  },
}));

vi.mock('../StreamingRecords', () => ({
  StreamingRecords: ({ prompt, records, isStreaming, onPromptEdit, onRecordsChange }: StreamingRecordsProps) => (
    <div data-testid="streaming-records">
      <div data-testid="prompt">{prompt}</div>
      <div data-testid="records-count">{records.length}</div>
      <div data-testid="is-streaming">{String(isStreaming)}</div>
      <button onClick={() => onPromptEdit('Edited Prompt')}>Edit Prompt</button>
      <button onClick={onRecordsChange}>Refresh Records</button>
    </div>
  ),
}));

describe('PromptInput', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial Render', () => {
    it('should render prompt input textarea', () => {
      render(<PromptInput />);

      expect(screen.getByLabelText(/enter your prompt/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /generate records/i })).toBeInTheDocument();
    });

    it('should render with initial prompt value', () => {
      render(<PromptInput initialPrompt="Initial test prompt" />);

      expect(screen.getByDisplayValue('Initial test prompt')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /regenerate records/i })).toBeInTheDocument();
    });

    it('should show warning when initial prompt exists', () => {
      render(<PromptInput initialPrompt="Test" />);

      expect(
        screen.getByText(/submitting a new prompt will delete all existing records/i)
      ).toBeInTheDocument();
    });
  });

  describe('Prompt Submission', () => {
    it('should allow typing in the textarea', async () => {
      const user = userEvent.setup();
      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test prompt');

      expect(screen.getByDisplayValue('Test prompt')).toBeInTheDocument();
    });

    it('should show error when submitting empty prompt', async () => {
      const user = userEvent.setup();
      render(<PromptInput />);

      const submitButton = screen.getByRole('button', { name: /generate records/i });
      await user.click(submitButton);

      expect(screen.getByText('Please enter a prompt')).toBeInTheDocument();
      expect(apiClient.submitPromptStream).not.toHaveBeenCalled();
    });

    it('should call submitPromptStream with correct prompt', async () => {
      const user = userEvent.setup();
      const mockStreamFn = vi.fn((content, callback) => {
        callback({ type: 'prompt_created', promptId: 1 });
        callback({ type: 'complete', promptId: 1 });
        return Promise.resolve();
      });
      vi.mocked(apiClient.submitPromptStream).mockImplementation(mockStreamFn);

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test prompt');

      const submitButton = screen.getByRole('button', { name: /generate records/i });
      await user.click(submitButton);

      expect(mockStreamFn).toHaveBeenCalledWith(
        'Test prompt',
        expect.any(Function)
      );
    });

    it('should disable textarea and button while streaming', async () => {
      const user = userEvent.setup();
      const mockStreamFn = vi.fn(() => {
        return new Promise(resolve => setTimeout(resolve, 100));
      });
      vi.mocked(apiClient.submitPromptStream).mockImplementation(mockStreamFn);

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test prompt');

      const submitButton = screen.getByRole('button', { name: /generate records/i });
      await user.click(submitButton);

      expect(textarea).toBeDisabled();
      expect(submitButton).toBeDisabled();
      expect(screen.getByRole('button', { name: /generating\.\.\./i })).toBeInTheDocument();
    });
  });

  describe('Streaming Events', () => {
    it('should handle prompt_created event and set promptId', async () => {
      const user = userEvent.setup();
      const mockStreamFn = vi.fn((content, callback) => {
        callback({ type: 'prompt_created', promptId: 123 });
        callback({ type: 'complete', promptId: 123 });
        return Promise.resolve();
      });
      vi.mocked(apiClient.submitPromptStream).mockImplementation(mockStreamFn);
      vi.mocked(apiClient.getRecordsForPrompt).mockResolvedValue({
        success: true,
        data: { records: [] },
      });

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test');
      await user.click(screen.getByRole('button', { name: /generate records/i }));

      await waitFor(() => {
        expect(mockStreamFn).toHaveBeenCalled();
      });
    });

    it('should add records as they stream in', async () => {
      const user = userEvent.setup();
      const mockStreamFn = vi.fn((content, callback) => {
        callback({ type: 'prompt_created', promptId: 1 });
        callback({
          type: 'record',
          record: {
            id: 1,
            promptId: 1,
            title: 'Record 1',
            body: 'Body 1',
            isDeleted: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        });
        callback({
          type: 'record',
          record: {
            id: 2,
            promptId: 1,
            title: 'Record 2',
            body: 'Body 2',
            isDeleted: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        });
        callback({ type: 'complete', promptId: 1 });
        return Promise.resolve();
      });
      vi.mocked(apiClient.submitPromptStream).mockImplementation(mockStreamFn);

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test');
      await user.click(screen.getByRole('button', { name: /generate records/i }));

      await waitFor(() => {
        const recordsCount = screen.getByTestId('records-count');
        expect(recordsCount).toHaveTextContent('2');
      });
    });

    it('should handle error events', async () => {
      const user = userEvent.setup();
      const mockStreamFn = vi.fn((content, callback) => {
        callback({ type: 'error', error: 'Stream error occurred' });
        return Promise.resolve();
      });
      vi.mocked(apiClient.submitPromptStream).mockImplementation(mockStreamFn);

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test');
      await user.click(screen.getByRole('button', { name: /generate records/i }));

      await waitFor(() => {
        expect(screen.getByText('Stream error occurred')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle exception during streaming', async () => {
      const user = userEvent.setup();
      vi.mocked(apiClient.submitPromptStream).mockRejectedValue(
        new Error('Network failure')
      );

      render(<PromptInput />);

      const textarea = screen.getByLabelText(/enter your prompt/i);
      await user.type(textarea, 'Test');
      await user.click(screen.getByRole('button', { name: /generate records/i }));

      await waitFor(() => {
        expect(screen.getByText('Network failure')).toBeInTheDocument();
      });
    });
  });
});
