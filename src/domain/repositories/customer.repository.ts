import { Customer } from '../entities/customer';

export abstract class CustomerRepository {
  abstract findById(id: string): Promise<Customer | null>;
  abstract findByEmail(email: string): Promise<Customer | null>;
  abstract create(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Promise<Customer>;
  abstract update(id: string, data: Partial<Omit<Customer, 'id' | 'createdAt'>>): Promise<Customer>;
  abstract incrementTransactionCount(id: string, isFraud: boolean): Promise<void>;
}
