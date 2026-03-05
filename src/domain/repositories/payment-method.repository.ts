import { PaymentMethod } from '../entities/payment-method';

export abstract class PaymentMethodRepository {
  abstract findById(id: string): Promise<PaymentMethod | null>;
  abstract findByCustomerId(customerId: string): Promise<PaymentMethod[]>;
  abstract findByFingerprint(fingerprint: string): Promise<PaymentMethod | null>;
  abstract create(
    data: Omit<PaymentMethod, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<PaymentMethod>;
  abstract update(
    id: string,
    data: Partial<Omit<PaymentMethod, 'id' | 'createdAt'>>,
  ): Promise<PaymentMethod>;
}
