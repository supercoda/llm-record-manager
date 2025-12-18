'use client';

import { useState } from 'react';
import { apiClient } from '@/client/lib/ApiClient';
import type { Record } from '@/types/database';

export interface RecordCardProps {
  record: Record;
  onRecordChange?: () => void;
}

export function RecordCard({ record, onRecordChange }: RecordCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [title, setTitle] = useState(record.title);
  const [body, setBody] = useState(record.body);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!title.trim() || !body.trim()) {
      setError('Title and body cannot be empty');
      return;
    }

    const result = await apiClient.updateRecord(record.id, title, body);

    if (result.success) {
      setIsEditing(false);
      setError(null);
      onRecordChange?.();
    } else {
      setError(result.error);
    }
  };

  const handleCancel = () => {
    setTitle(record.title);
    setBody(record.body);
    setIsEditing(false);
    setError(null);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this record?')) {
      return;
    }

    setIsDeleting(true);
    const result = await apiClient.deleteRecord(record.id);

    if (!result.success) {
      setError(result.error);
      setIsDeleting(false);
      return;
    }

    onRecordChange?.();
  };

  if (isDeleting) {
    return (
      <div className="p-6 bg-gray-100 rounded-lg border border-gray-200 opacity-50">
        <p className="text-gray-500">Deleting...</p>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="p-6 bg-white rounded-lg border-2 border-blue-500 shadow-md space-y-4">
        <div>
          <label htmlFor={`title-${record.id}`} className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            id={`title-${record.id}`}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor={`body-${record.id}`} className="block text-sm font-medium text-gray-700 mb-1">
            Body
          </label>
          <textarea
            id={`body-${record.id}`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {error && (
          <div className="p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{record.title}</h3>
        <div className="flex gap-2 ml-4">
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded transition-colors"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1 text-sm bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
      <p className="text-gray-700 whitespace-pre-wrap">{record.body}</p>
    </div>
  );
}
