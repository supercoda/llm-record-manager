'use client';

import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {apiClient} from '@/client/lib/ApiClient';
import {StreamingRecords} from '@/client/components/StreamingRecords';
import type {Record} from '@/types/database';

export interface PromptInputProps {
  initialPrompt?: string;
}

export function PromptInput(input: PromptInputProps) {
  const router = useRouter();
  const [prompt, setPrompt] = useState(input.initialPrompt ?? '');
  const [promptId, setPromptId] = useState(0);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingRecords, setStreamingRecords] = useState<Record[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async () => {
    if (promptId > 0) {
      const response = await apiClient.getRecordsForPrompt(promptId);
      if (response.success) {
        setStreamingRecords(response.data.records);
      }
    }
  };

  const submitPromptStream = async (promptText: string) => {
    setIsStreaming(true);
    setStreamingRecords([]);
    setError(null);

    try {
      await apiClient.submitPromptStream(promptText, (event) => {
        switch (event.type) {
          case 'prompt_created':
            setPromptId(event.promptId);
            break;
          case 'record':
            setStreamingRecords(prev => [...prev, event.record]);
            break;
          case 'complete':
            setIsStreaming(false);

            router.refresh();
            break;
          case 'error':
            setError(event.error);
            setIsStreaming(false);
            break;
        }
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      setIsStreaming(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    await submitPromptStream(prompt);
  };

  const handlePromptEdit = async (newPrompt: string) => {
    setPrompt(newPrompt);
    await submitPromptStream(newPrompt);
  };

  return (
    <>
      <div className="w-full max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
              Enter your prompt
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., I am an accountant, and my client is asking for advice on strategies to optimize their tax structure..."
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              disabled={isStreaming}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isStreaming}
            className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-md transition-colors"
          >
            {isStreaming ? 'Generating...' : input.initialPrompt ? 'Regenerate Records' : 'Generate Records'}
          </button>

          {input.initialPrompt && (
            <p className="text-xs text-gray-500 text-center">
              Submitting a new prompt will delete all existing records
            </p>
          )}
        </form>
      </div>

      {(streamingRecords.length > 0 || isStreaming) && (
        <StreamingRecords
          prompt={prompt}
          records={streamingRecords}
          isStreaming={isStreaming}
          onPromptEdit={handlePromptEdit}
          onRecordsChange={fetchRecords}
        />
      )}
    </>
  );
}
