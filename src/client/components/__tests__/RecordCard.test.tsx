import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecordCard } from '../RecordCard';
import { apiClient } from '@/client/lib/ApiClient';
import type { Record } from '@/types/database';

vi.mock('@/client/lib/ApiClient', () => ({
  apiClient: {
    updateRecord: vi.fn(),
    deleteRecord: vi.fn(),
  },
}));

describe('RecordCard', () => {
  const mockRecord: Record = {
    id: 1,
    promptId: 1,
    title: 'Test Title',
    body: 'Test Body',
    isDeleted: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockOnRecordChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Display Mode', () => {
    it('should render record title and body', () => {
      render(<RecordCard record={mockRecord} />);

      expect(screen.getByText('Test Title')).toBeInTheDocument();
      expect(screen.getByText('Test Body')).toBeInTheDocument();
    });

    it('should render edit and delete buttons', () => {
      render(<RecordCard record={mockRecord} />);

      expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });

    it('should switch to edit mode when edit button is clicked', async () => {
      const user = userEvent.setup();
      render(<RecordCard record={mockRecord} />);

      const editButton = screen.getByRole('button', { name: /edit/i });
      await user.click(editButton);

      expect(screen.getByDisplayValue('Test Title')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test Body')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });
  });

  describe('Edit Mode', () => {
    it('should allow editing title and body', async () => {
      const user = userEvent.setup();
      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));

      const titleInput = screen.getByDisplayValue('Test Title');
      const bodyTextarea = screen.getByDisplayValue('Test Body');

      await user.clear(titleInput);
      await user.type(titleInput, 'New Title');
      await user.clear(bodyTextarea);
      await user.type(bodyTextarea, 'New Body');

      expect(screen.getByDisplayValue('New Title')).toBeInTheDocument();
      expect(screen.getByDisplayValue('New Body')).toBeInTheDocument();
    });

    it('should save changes and call onRecordChange on successful save', async () => {
      const user = userEvent.setup();
      vi.mocked(apiClient.updateRecord).mockResolvedValue({ success: true, data: undefined });

      render(<RecordCard record={mockRecord} onRecordChange={mockOnRecordChange} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));

      const titleInput = screen.getByDisplayValue('Test Title');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Title');

      await user.click(screen.getByRole('button', { name: /save/i }));

      await waitFor(() => {
        expect(apiClient.updateRecord).toHaveBeenCalledWith(
          1,
          'Updated Title',
          'Test Body'
        );
        expect(mockOnRecordChange).toHaveBeenCalled();
      });
    });

    it('should show error when saving with empty title', async () => {
      const user = userEvent.setup();
      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));

      const titleInput = screen.getByDisplayValue('Test Title');
      await user.clear(titleInput);

      await user.click(screen.getByRole('button', { name: /save/i }));

      expect(screen.getByText('Title and body cannot be empty')).toBeInTheDocument();
      expect(apiClient.updateRecord).not.toHaveBeenCalled();
    });

    it('should show error when saving with empty body', async () => {
      const user = userEvent.setup();
      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));

      const bodyTextarea = screen.getByDisplayValue('Test Body');
      await user.clear(bodyTextarea);

      await user.click(screen.getByRole('button', { name: /save/i }));

      expect(screen.getByText('Title and body cannot be empty')).toBeInTheDocument();
      expect(apiClient.updateRecord).not.toHaveBeenCalled();
    });

    it('should display API error on failed save', async () => {
      const user = userEvent.setup();
      vi.mocked(apiClient.updateRecord).mockResolvedValue({
        success: false,
        error: 'Network error',
      });

      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));
      await user.click(screen.getByRole('button', { name: /save/i }));

      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument();
      });
    });

    it('should cancel editing and revert changes', async () => {
      const user = userEvent.setup();
      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /edit/i }));

      const titleInput = screen.getByDisplayValue('Test Title');
      await user.clear(titleInput);
      await user.type(titleInput, 'Changed Title');

      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(screen.getByText('Test Title')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('Changed Title')).not.toBeInTheDocument();
    });
  });

  describe('Delete', () => {
    it('should show confirmation dialog when delete is clicked', async () => {
      const user = userEvent.setup();
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /delete/i }));

      expect(confirmSpy).toHaveBeenCalledWith('Are you sure you want to delete this record?');
    });

    it('should not delete if user cancels confirmation', async () => {
      const user = userEvent.setup();
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /delete/i }));

      expect(apiClient.deleteRecord).not.toHaveBeenCalled();
    });

    it('should delete and call onRecordChange on successful deletion', async () => {
      const user = userEvent.setup();
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      vi.mocked(apiClient.deleteRecord).mockResolvedValue({ success: true, data: undefined });

      render(<RecordCard record={mockRecord} onRecordChange={mockOnRecordChange} />);

      await user.click(screen.getByRole('button', { name: /delete/i }));

      await waitFor(() => {
        expect(apiClient.deleteRecord).toHaveBeenCalledWith(1);
        expect(mockOnRecordChange).toHaveBeenCalled();
      });
    });

    it('should show deleting state during deletion', async () => {
      const user = userEvent.setup();
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      vi.mocked(apiClient.deleteRecord).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true, data: undefined }), 100))
      );

      render(<RecordCard record={mockRecord} />);

      await user.click(screen.getByRole('button', { name: /delete/i }));

      expect(screen.getByText('Deleting...')).toBeInTheDocument();
    });
  });
});
