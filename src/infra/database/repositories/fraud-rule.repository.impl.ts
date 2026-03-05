import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { FraudRule } from 'src/domain/entities/fraud-rule';
import { FraudRuleRepository } from 'src/domain/repositories/fraud-rule.repository';
import { fraudRules } from '../drizzle/schema/fraud-rules.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class FraudRuleRepositoryDrizzle extends FraudRuleRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findById(id: string): Promise<FraudRule | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(fraudRules)
      .where(eq(fraudRules.id, id))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findAll(): Promise<FraudRule[]> {
    const results = await this.drizzle.db.select().from(fraudRules);
    return results.map(this.toEntity);
  }

  async findActive(): Promise<FraudRule[]> {
    const results = await this.drizzle.db
      .select()
      .from(fraudRules)
      .where(eq(fraudRules.isActive, true));

    return results.map(this.toEntity);
  }

  async create(data: Omit<FraudRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<FraudRule> {
    const [created] = await this.drizzle.db
      .insert(fraudRules)
      .values({
        name: data.name,
        description: data.description,
        logicExpression: data.logicExpression,
        action: data.action,
        priority: data.priority,
        isActive: data.isActive,
      })
      .returning();

    return this.toEntity(created);
  }

  async update(id: string, data: Partial<Omit<FraudRule, 'id' | 'createdAt'>>): Promise<FraudRule> {
    const [updated] = await this.drizzle.db
      .update(fraudRules)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(fraudRules.id, id))
      .returning();

    return this.toEntity(updated);
  }

  private toEntity(record: typeof fraudRules.$inferSelect): FraudRule {
    return {
      id: record.id,
      name: record.name,
      description: record.description ?? null,
      logicExpression: record.logicExpression,
      action: record.action,
      priority: record.priority,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
