import { pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const allowlists = pgTable('allowlists', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: varchar('type', { length: 50 }).notNull(),
  value: varchar('value', { length: 255 }).notNull(),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
});

export type AllowlistRecord = typeof allowlists.$inferSelect;
export type NewAllowlistRecord = typeof allowlists.$inferInsert;
