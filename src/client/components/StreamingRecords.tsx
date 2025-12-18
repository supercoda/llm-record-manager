'use client';

import { useState } from 'react';
import type { Record } from '@/types/database';
import { RecordCard } from '@/client/components/RecordCard';

export interface StreamingRecordsProps {
  prompt: string;
  records: Record[];
  isStreaming: boolean;
  onPromptEdit: (newPrompt: string) => void;
  onRecordsChange: () => void;
}

export function StreamingRecords({ prompt, records, isStreaming, onPromptEdit, onRecordsChange }: StreamingRecordsProps) {
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState(prompt);
  const [error, setError] = useState<string | null>(null);

  if (records.length === 0 && !isStreaming) return null;

  const handleSavePrompt = () => {
    if (!editedPrompt.trim()) {
      setError('Prompt cannot be empty');
      return;
    }

    setIsEditingPrompt(false);
    setError(null);
    onPromptEdit(editedPrompt);
  };

  const handleCancelEdit = () => {
    setEditedPrompt(prompt);
    setIsEditingPrompt(false);
    setError(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="p-6 bg-white rounded-lg border-2 border-blue-500 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {isStreaming ? 'Generating Results...' : 'Generated Results'}
          </h2>
          {isStreaming && (
            <div className="animate-pulse flex gap-1">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
            </div>
          )}
        </div>

        {/* Prompt Display/Edit */}
        {isEditingPrompt ? (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border-2 border-blue-500 space-y-3">
            <h3 className="text-sm font-semibold text-blue-900">Edit Your Prompt:</h3>
            <textarea
              value={editedPrompt}
              onChange={(e) => setEditedPrompt(e.target.value)}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            {error && (
              <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                {error}
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleSavePrompt}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
              >
                Save & Regenerate
              </button>
              <button
                onClick={handleCancelEdit}
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Your Prompt:</h3>
                <p className="text-gray-800 whitespace-pre-wrap">{prompt}</p>
              </div>
              {!isStreaming && (
                <button
                  onClick={() => setIsEditingPrompt(true)}
                  className="ml-4 px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                >
                  Edit
                </button>
              )}
            </div>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Results {records.length > 0 && `(${records.length})`}
          </h3>
          <div className="space-y-4">
            {records.map((record, index) => (
              <div key={record.id || index} className="animate-fadeIn">
                <RecordCard record={record} onRecordChange={onRecordsChange} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
