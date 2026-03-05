export type FraudRuleAction = 'block' | 'review' | 'allow';

export interface FraudRule {
  id: string;
  name: string;
  description: string | null;
  logicExpression: string;
  action: FraudRuleAction | string;
  priority: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
