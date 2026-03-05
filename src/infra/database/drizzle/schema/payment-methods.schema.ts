import { boolean, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { customers } from './customers.schema';

export const paymentMethods = pgTable('payment_methods', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id')
    .notNull()
    .references(() => customers.id),
  type: varchar('type', { length: 50 }).notNull(),
  last4: varchar('last4', { length: 4 }),
  bin: varchar('bin', { length: 8 }),
  fingerprint: varchar('fingerprint', { length: 255 }),
  expiryMonth: integer('expiry_month'),
  expiryYear: integer('expiry_year'),
  brand: varchar('brand', { length: 50 }),
  funding: varchar('funding', { length: 50 }),
  country: varchar('country', { length: 2 }),
  isBlocked: boolean('is_blocked').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type PaymentMethodRecord = typeof paymentMethods.$inferSelect;
export type NewPaymentMethodRecord = typeof paymentMethods.$inferInsert;
