import { Injectable } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { Blocklist } from 'src/domain/entities/blocklist';
import { BlocklistRepository } from 'src/domain/repositories/blocklist.repository';
import { blocklists } from '../drizzle/schema/blocklists.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class BlocklistRepositoryDrizzle extends BlocklistRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findByTypeAndValue(type: string, value: string): Promise<Blocklist | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(blocklists)
      .where(and(eq(blocklists.type, type), eq(blocklists.value, value)))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findAll(): Promise<Blocklist[]> {
    const results = await this.drizzle.db.select().from(blocklists);
    return results.map((result) => this.toEntity(result));
  }

  async create(data: Omit<Blocklist, 'id' | 'createdAt'>): Promise<Blocklist> {
    const [created] = await this.drizzle.db
      .insert(blocklists)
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
    await this.drizzle.db.delete(blocklists).where(eq(blocklists.id, id));
  }

  private toEntity(record: typeof blocklists.$inferSelect): Blocklist {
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
