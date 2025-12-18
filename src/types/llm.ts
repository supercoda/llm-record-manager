export interface LLMRecord {
  title: string;
  body: string;
}

export interface LLMResponse {
  records: LLMRecord[];
  rawResponse: string;
}

export interface LLMProvider {
  generateRecordsStream(prompt: string): AsyncGenerator<LLMRecord>;
}

export type LLMProviderType = 'openai' | 'anthropic' | 'mock';

export interface LLMConfig {
  provider: LLMProviderType;
  apiKey?: string;
  model?: string;
}
