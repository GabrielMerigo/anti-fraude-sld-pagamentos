import { Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { Customer } from 'src/domain/entities/customer';
import { CustomerRepository } from 'src/domain/repositories/customer.repository';
import { customers } from '../drizzle/schema/customers.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class CustomerRepositoryDrizzle extends CustomerRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findById(id: string): Promise<Customer | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(customers)
      .where(eq(customers.id, id))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(customers)
      .where(eq(customers.email, email))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async create(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer> {
    const [created] = await this.drizzle.db
      .insert(customers)
      .values({
        email: data.email,
        name: data.name,
        riskScore: data.riskScore,
        isBlocked: data.isBlocked,
        lastLoginIp: data.lastLoginIp,
        totalTransactions: data.totalTransactions,
        totalFraudTransactions: data.totalFraudTransactions,
      })
      .returning();

    return this.toEntity(created);
  }

  async update(id: string, data: Partial<Omit<Customer, 'id' | 'createdAt'>>): Promise<Customer> {
    const [updated] = await this.drizzle.db
      .update(customers)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, id))
      .returning();

    return this.toEntity(updated);
  }

  async incrementTransactionCount(id: string, isFraud: boolean): Promise<void> {
    await this.drizzle.db
      .update(customers)
      .set({
        totalTransactions: sql`${customers.totalTransactions} + 1`,
        totalFraudTransactions: isFraud
          ? sql`${customers.totalFraudTransactions} + 1`
          : customers.totalFraudTransactions,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, id));
  }

  private toEntity(record: typeof customers.$inferSelect): Customer {
    return {
      id: record.id,
      email: record.email,
      name: record.name,
      riskScore: record.riskScore,
      isBlocked: record.isBlocked,
      lastLoginIp: record.lastLoginIp ?? null,
      totalTransactions: record.totalTransactions,
      totalFraudTransactions: record.totalFraudTransactions,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
