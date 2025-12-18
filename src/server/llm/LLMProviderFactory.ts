import { LLMProvider, LLMConfig } from '@/types/llm';
import { OpenAIProvider } from './providers/OpenAIProvider';
import { MockProvider } from './providers/MockProvider';

export function createLLMProvider(config: LLMConfig): LLMProvider {
  switch (config.provider) {
    case 'openai':
      if (!config.apiKey) {
        throw new Error('OpenAI API key is required');
      }
      return new OpenAIProvider(config.apiKey, config.model);

    case 'mock':
      return new MockProvider();

    case 'anthropic':
      throw new Error('Anthropic provider not yet implemented. Use OpenAI or Mock provider.');

    default:
      throw new Error(`Unknown LLM provider: ${config.provider}`);
  }
}

export function getLLMProviderFromEnv(): LLMProvider {
  const provider = (process.env.LLM_PROVIDER || 'mock') as LLMConfig['provider'];
  const apiKey = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  const model = process.env.LLM_MODEL;

  return createLLMProvider({
    provider,
    apiKey,
    model,
  });
}
