import OpenAI from 'openai';
import { LLMProvider, LLMRecord } from '@/types/llm';
import { z } from 'zod';

const RecordSchema = z.object({
  title: z.string(),
  body: z.string(),
});

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model = 'gpt-4o-mini') {
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async *generateRecordsStream(prompt: string): AsyncGenerator<LLMRecord> {
    const systemPrompt = `You are a helpful assistant that generates structured lists of records based on user prompts.
Generate each record one at a time in this exact format:
---RECORD---
{"title": "Record Title Here", "body": "Detailed body text here"}
---END---

Generate multiple records (at least 3). Each record must be wrapped with ---RECORD--- and ---END--- markers.`;

    const stream = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      stream: true,
      temperature: 0.7,
    });

    let buffer = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      buffer += content;

      let recordMatch;
      while ((recordMatch = buffer.match(/---RECORD---\s*(\{[^}]+\})\s*---END---/))) {
        try {
          const recordJson = recordMatch[1];
          const record = JSON.parse(recordJson);
          const validated = RecordSchema.parse(record);

          yield validated;
          buffer = buffer.replace(recordMatch[0], '');
        } catch (error) {
          console.error('Failed to parse record:', error);

          buffer = buffer.replace(recordMatch[0], '');
        }
      }
    }

    const finalMatches = buffer.matchAll(/---RECORD---\s*(\{[^}]+\})\s*---END---/g);
    for (const match of finalMatches) {
      try {
        const record = JSON.parse(match[1]);
        const validated = RecordSchema.parse(record);
        yield validated;
      } catch (error) {
        console.error('Failed to parse final record:', error);
      }
    }
  }
}
