import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StreamingRecords } from '../StreamingRecords';
import type { Record } from '@/types/database';
import {RecordCardProps} from "@/client/components/RecordCard";

vi.mock('../RecordCard', () => ({
  RecordCard: ({ record, onRecordChange }: RecordCardProps) => (
    <div data-testid={`record-${record.id}`}>
      <h3>{record.title}</h3>
      <button onClick={onRecordChange}>Change Record</button>
    </div>
  ),
}));

describe('StreamingRecords', () => {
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

  const mockOnPromptEdit = vi.fn();
  const mockOnRecordsChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render nothing when no records and not streaming', () => {
      const { container } = render(
        <StreamingRecords
          prompt="Test prompt"
          records={[]}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(container.firstChild).toBeNull();
    });

    it('should render when streaming even with no records', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={[]}
          isStreaming={true}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByText('Generating Results...')).toBeInTheDocument();
    });

    it('should render all records', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByTestId('record-1')).toBeInTheDocument();
      expect(screen.getByTestId('record-2')).toBeInTheDocument();
      expect(screen.getByText('Record 1')).toBeInTheDocument();
      expect(screen.getByText('Record 2')).toBeInTheDocument();
    });

    it('should display record count', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByText('Results (2)')).toBeInTheDocument();
    });

    it('should show "Generating Results..." when streaming', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={true}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByText('Generating Results...')).toBeInTheDocument();
    });

    it('should show "Generated Results" when not streaming', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByText('Generated Results')).toBeInTheDocument();
    });

    it('should display the prompt', () => {
      render(
        <StreamingRecords
          prompt="My test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      expect(screen.getByText('Your Prompt:')).toBeInTheDocument();
      expect(screen.getByText('My test prompt')).toBeInTheDocument();
    });
  });

  describe('Prompt Editing', () => {
    it('should show edit button when not streaming', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      expect(editButtons.length).toBeGreaterThan(0);
    });

    it('should not show edit button when streaming', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={true}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButtons = screen.queryAllByRole('button', { name: /^edit$/i });
      expect(editButtons).toHaveLength(0);
    });

    it('should enter edit mode when edit button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButton = screen.getByRole('button', { name: /^edit$/i });
      await user.click(editButton);

      expect(screen.getByText('Edit Your Prompt:')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test prompt')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save & regenerate/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('should allow editing prompt text', async () => {
      const user = userEvent.setup();
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButton = screen.getByRole('button', { name: /^edit$/i });
      await user.click(editButton);

      const textarea = screen.getByDisplayValue('Test prompt');
      await user.clear(textarea);
      await user.type(textarea, 'Edited prompt');

      expect(screen.getByDisplayValue('Edited prompt')).toBeInTheDocument();
    });

    it('should call onPromptEdit when save is clicked', async () => {
      const user = userEvent.setup();
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButton = screen.getByRole('button', { name: /^edit$/i });
      await user.click(editButton);

      const textarea = screen.getByDisplayValue('Test prompt');
      await user.clear(textarea);
      await user.type(textarea, 'New prompt');

      const saveButton = screen.getByRole('button', { name: /save & regenerate/i });
      await user.click(saveButton);

      expect(mockOnPromptEdit).toHaveBeenCalledWith('New prompt');
    });

    it('should show error when saving empty prompt', async () => {
      const user = userEvent.setup();
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButton = screen.getByRole('button', { name: /^edit$/i });
      await user.click(editButton);

      const textarea = screen.getByDisplayValue('Test prompt');
      await user.clear(textarea);

      const saveButton = screen.getByRole('button', { name: /save & regenerate/i });
      await user.click(saveButton);

      expect(screen.getByText('Prompt cannot be empty')).toBeInTheDocument();
      expect(mockOnPromptEdit).not.toHaveBeenCalled();
    });

    it('should cancel editing and revert changes', async () => {
      const user = userEvent.setup();
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const editButton = screen.getByRole('button', { name: /^edit$/i });
      await user.click(editButton);

      const textarea = screen.getByDisplayValue('Test prompt');
      await user.clear(textarea);
      await user.type(textarea, 'Changed');

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(screen.getByText('Test prompt')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('Changed')).not.toBeInTheDocument();
    });
  });

  describe('Record Changes', () => {
    it('should pass onRecordsChange to RecordCard components', () => {
      render(
        <StreamingRecords
          prompt="Test prompt"
          records={mockRecords}
          isStreaming={false}
          onPromptEdit={mockOnPromptEdit}
          onRecordsChange={mockOnRecordsChange}
        />
      );

      const changeButtons = screen.getAllByRole('button', { name: /change record/i });
      expect(changeButtons).toHaveLength(2);
    });
  });
});
