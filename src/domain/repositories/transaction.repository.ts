import { Transaction } from '../entities/transaction';

export abstract class TransactionRepository {
  abstract findById(id: string): Promise<Transaction | null>;
  abstract findByCustomerId(customerId: string): Promise<Transaction[]>;
  abstract create(data: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction>;
  abstract update(
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt'>>,
  ): Promise<Transaction>;
}
