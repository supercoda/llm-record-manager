import { prompts, records } from '@/server/db/schema';

export type Prompt = typeof prompts.$inferSelect;
export type Record = typeof records.$inferSelect;