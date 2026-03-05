export type PaymentMethodType = 'card' | 'bank_account' | 'wallet';
export type PaymentMethodFunding = 'credit' | 'debit' | 'prepaid';

export interface PaymentMethod {
  id: string;
  customerId: string;
  type: PaymentMethodType | string;
  last4: string | null;
  bin: string | null;
  fingerprint: string | null;
  expiryMonth: number | null;
  expiryYear: number | null;
  brand: string | null;
  funding: PaymentMethodFunding | string | null;
  country: string | null;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}
