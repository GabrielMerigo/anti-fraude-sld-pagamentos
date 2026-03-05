import { boolean, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const customers = pgTable('customers', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  riskScore: integer('risk_score').notNull().default(0),
  isBlocked: boolean('is_blocked').notNull().default(false),
  lastLoginIp: varchar('last_login_ip', { length: 45 }),
  totalTransactions: integer('total_transactions').notNull().default(0),
  totalFraudTransactions: integer('total_fraud_transactions').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type CustomerRecord = typeof customers.$inferSelect;
export type NewCustomerRecord = typeof customers.$inferInsert;
