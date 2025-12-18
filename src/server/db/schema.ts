import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import {relations} from "drizzle-orm";

export const prompts = sqliteTable('prompts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  content: text('content').notNull(),
  isDeleted: integer('is_deleted').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const records = sqliteTable('records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  promptId: integer('prompt_id').notNull().references(() => prompts.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  isDeleted: integer('is_deleted').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const promptsRecordsRelations = relations(prompts, ({ many }) => ({
    records: many(records),
}));
export const recordsPromptsRelations = relations(records, ({ one }) => ({
    prompts: one(prompts),
}));
