export interface Customer {
  id: string;
  email: string;
  name: string;
  riskScore: number;
  isBlocked: boolean;
  lastLoginIp: string | null;
  totalTransactions: number;
  totalFraudTransactions: number;
  createdAt: Date;
  updatedAt: Date;
}
