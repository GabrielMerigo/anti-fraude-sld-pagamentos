import { FraudRule } from '../entities/fraud-rule';

export abstract class FraudRuleRepository {
  abstract findById(id: string): Promise<FraudRule | null>;
  abstract findAll(): Promise<FraudRule[]>;
  abstract findActive(): Promise<FraudRule[]>;
  abstract create(data: Omit<FraudRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<FraudRule>;
  abstract update(
    id: string,
    data: Partial<Omit<FraudRule, 'id' | 'createdAt'>>,
  ): Promise<FraudRule>;
}
