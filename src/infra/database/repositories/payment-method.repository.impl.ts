import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { PaymentMethod } from 'src/domain/entities/payment-method';
import { PaymentMethodRepository } from 'src/domain/repositories/payment-method.repository';
import { paymentMethods } from '../drizzle/schema/payment-methods.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class PaymentMethodRepositoryDrizzle extends PaymentMethodRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findById(id: string): Promise<PaymentMethod | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.id, id))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findByCustomerId(customerId: string): Promise<PaymentMethod[]> {
    const results = await this.drizzle.db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.customerId, customerId));

    return results.map(this.toEntity);
  }

  async findByFingerprint(fingerprint: string): Promise<PaymentMethod | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.fingerprint, fingerprint))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async create(
    data: Omit<PaymentMethod, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<PaymentMethod> {
    const [created] = await this.drizzle.db
      .insert(paymentMethods)
      .values({
        customerId: data.customerId,
        type: data.type,
        last4: data.last4,
        bin: data.bin,
        fingerprint: data.fingerprint,
        expiryMonth: data.expiryMonth,
        expiryYear: data.expiryYear,
        brand: data.brand,
        funding: data.funding,
        country: data.country,
        isBlocked: data.isBlocked,
      })
      .returning();

    return this.toEntity(created);
  }

  async update(
    id: string,
    data: Partial<Omit<PaymentMethod, 'id' | 'createdAt'>>,
  ): Promise<PaymentMethod> {
    const [updated] = await this.drizzle.db
      .update(paymentMethods)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(paymentMethods.id, id))
      .returning();

    return this.toEntity(updated);
  }

  private toEntity(record: typeof paymentMethods.$inferSelect): PaymentMethod {
    return {
      id: record.id,
      customerId: record.customerId,
      type: record.type,
      last4: record.last4 ?? null,
      bin: record.bin ?? null,
      fingerprint: record.fingerprint ?? null,
      expiryMonth: record.expiryMonth ?? null,
      expiryYear: record.expiryYear ?? null,
      brand: record.brand ?? null,
      funding: record.funding ?? null,
      country: record.country ?? null,
      isBlocked: record.isBlocked,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
