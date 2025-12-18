import {db} from '@/server/db/client';
import {prompts, records} from '@/server/db/schema';
import type {Prompt} from '@/types/database';
import {StreamEvent} from '@/types/api';
import {getLLMProviderFromEnv} from '@/server/llm';

export class PromptService {
  async *createPromptStreaming(content: string): AsyncGenerator<StreamEvent> {
    const llmProvider = getLLMProviderFromEnv();

    try {
      await this.cleanUpData();

      const [newPrompt] = await db
        .insert(prompts)
        .values({
          content,
          isDeleted: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      yield { type: 'prompt_created', promptId: newPrompt.id };

      for await (const llmRecord of llmProvider.generateRecordsStream(content)) {
        const [insertedRecord] = await db
          .insert(records)
          .values({
            promptId: newPrompt.id,
            title: llmRecord.title,
            body: llmRecord.body,
            isDeleted: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
          .returning();

        yield { type: 'record', record: insertedRecord };
      }

      yield { type: 'complete', promptId: newPrompt.id };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      yield { type: 'error', error: errorMessage };
    }
  }

  async getCurrentPrompt(): Promise<Prompt | null> {
    const [currentPrompt] = await db.select().from(prompts).limit(1);
    return currentPrompt || null;
  }

  async cleanUpData(): Promise<void> {
    await db.delete(records);
    await db.delete(prompts);
  }
}

export const promptService = new PromptService();
