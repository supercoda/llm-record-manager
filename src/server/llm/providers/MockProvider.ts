import { LLMProvider, LLMRecord } from '@/types/llm';
import {z} from 'zod';

const RecordSchema = z.object({
    title: z.string(),
    body: z.string(),
});

export class MockProvider implements LLMProvider {
  async *generateRecordsStream(prompt: string): AsyncGenerator<LLMRecord> {
      let response = '---RECORD---\n' +
          '{"title":"Maximise Concessional Superannuation Contributions","body":"Each partner should maximise concessional (pre-tax) super contributions up to the annual cap (currently $27,500 per person, including employer SG). Salary sacrifice reduces taxable income at marginal rates (up to 47%) while contributions are taxed at 15%. Consider using unused concessional cap carry-forward rules if total super balance is under $500,000."}\n' +
          '---END---\n' +
          '---RECORD---\n' +
          '{"title":"Spouse Super Contribution and Splitting Strategies","body":"If one partner earns less, consider spouse contributions to access the spouse tax offset (up to $540). Also consider splitting concessional super contributions to equalise balances over time, improving long-term tax efficiency and future retirement tax outcomes."}\n' +
          '---END---\n' +
          '---RECORD---\n' +
          '{"title":"Negative Gearing Through Investment Property or Shares","body":"Invest in income-producing assets where deductible expenses (interest, depreciation, costs) exceed income. Net losses can offset other taxable income, reducing current tax payable. Ensure investments are commercially viable and aligned with risk tolerance, not solely tax-driven."}\n' +
          '---END---';

      let recordMatch;
      while ((recordMatch = response.match(/---RECORD---\s*(\{[^}]+\})\s*---END---/))) {
          try {
              const recordJson = recordMatch[1];
              const record = JSON.parse(recordJson);
              const validated = RecordSchema.parse(record);

              await new Promise(resolve => setTimeout(resolve, 1000));

              yield validated;

              response = response.replace(recordMatch[0], '');
          } catch (error) {
              console.error('Failed to parse record:', error);

              response = response.replace(recordMatch[0], '');
          }
      }
  }
}
