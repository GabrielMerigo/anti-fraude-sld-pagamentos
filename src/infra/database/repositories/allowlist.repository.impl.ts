import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { Allowlist } from 'src/domain/entities/allowlist';
import { AllowlistRepository } from 'src/domain/repositories/allowlist.repository';
import { allowlists } from '../drizzle/schema/allowlists.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class AllowlistRepositoryDrizzle extends AllowlistRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findByTypeAndValue(type: string, value: string): Promise<Allowlist | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(allowlists)
      .where(and(eq(allowlists.type, type), eq(allowlists.value, value)))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findAll(): Promise<Allowlist[]> {
    const results = await this.drizzle.db.select().from(allowlists);
    return results.map((result) => this.toEntity(result));
  }

  async create(data: Omit<Allowlist, 'id' | 'createdAt'>): Promise<Allowlist> {
    const [created] = await this.drizzle.db
      .insert(allowlists)
      .values({
        type: data.type,
        value: data.value,
        reason: data.reason,
        expiresAt: data.expiresAt,
      })
      .returning();

    return this.toEntity(created);
  }

  async delete(id: string): Promise<void> {
    await this.drizzle.db.delete(allowlists).where(eq(allowlists.id, id));
  }

  private toEntity(record: typeof allowlists.$inferSelect): Allowlist {
    return {
      id: record.id,
      type: record.type,
      value: record.value,
      reason: record.reason ?? null,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt ?? null,
    };
  }
}
