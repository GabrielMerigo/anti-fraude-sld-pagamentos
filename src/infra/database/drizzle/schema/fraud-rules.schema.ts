import { boolean, integer, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const fraudRules = pgTable('fraud_rules', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull().unique(),
  description: text('description'),
  logicExpression: text('logic_expression').notNull(),
  action: varchar('action', { length: 50 }).notNull(),
  priority: integer('priority').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type FraudRuleRecord = typeof fraudRules.$inferSelect;
export type NewFraudRuleRecord = typeof fraudRules.$inferInsert;
