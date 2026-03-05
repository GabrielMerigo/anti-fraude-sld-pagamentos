import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { Transaction } from 'src/domain/entities/transaction';
import { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import { transactions } from '../drizzle/schema/transactions.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class TransactionRepositoryDrizzle extends TransactionRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findById(id: string): Promise<Transaction | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findByCustomerId(customerId: string): Promise<Transaction[]> {
    const results = await this.drizzle.db
      .select()
      .from(transactions)
      .where(eq(transactions.customerId, customerId));

    return results.map(this.toEntity);
  }

  async create(data: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    const [created] = await this.drizzle.db
      .insert(transactions)
      .values({
        customerId: data.customerId,
        paymentMethodId: data.paymentMethodId,
        amount: data.amount,
        currency: data.currency,
        status: data.status,
        processedAt: data.processedAt,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        deviceId: data.deviceId,
        riskScore: data.riskScore,
        fraudAction: data.fraudAction,
        fraudReason: data.fraudReason,
        metadata: data.metadata,
      })
      .returning();

    return this.toEntity(created);
  }

  async update(
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt'>>,
  ): Promise<Transaction> {
    const [updated] = await this.drizzle.db
      .update(transactions)
      .set(data)
      .where(eq(transactions.id, id))
      .returning();

    return this.toEntity(updated);
  }

  private toEntity(record: typeof transactions.$inferSelect): Transaction {
    return {
      id: record.id,
      customerId: record.customerId,
      paymentMethodId: record.paymentMethodId,
      amount: record.amount,
      currency: record.currency,
      status: record.status,
      createdAt: record.createdAt,
      processedAt: record.processedAt ?? null,
      ipAddress: record.ipAddress ?? null,
      userAgent: record.userAgent ?? null,
      deviceId: record.deviceId ?? null,
      riskScore: record.riskScore ?? null,
      fraudAction: record.fraudAction ?? null,
      fraudReason: record.fraudReason ?? null,
      metadata: (record.metadata as Record<string, unknown>) ?? null,
    };
  }
}
