import { Client } from '../entities/client';

export abstract class ClientRepository {
  abstract findById(id: string): Promise<Client | null>;
  abstract findByEmail(email: string): Promise<Client | null>;
  abstract create(data: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client>;
}
