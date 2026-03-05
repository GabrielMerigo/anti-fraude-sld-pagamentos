export type TransactionStatus = 'approved' | 'declined' | 'fraud_review';
export type FraudAction = 'block' | 'review' | 'allow';

export interface Transaction {
  id: string;
  customerId: string;
  paymentMethodId: string;
  amount: string;
  currency: string;
  status: TransactionStatus | string;
  createdAt: Date;
  processedAt: Date | null;
  ipAddress: string | null;
  userAgent: string | null;
  deviceId: string | null;
  riskScore: number | null;
  fraudAction: FraudAction | string | null;
  fraudReason: string | null;
  metadata: Record<string, unknown> | null;
}
