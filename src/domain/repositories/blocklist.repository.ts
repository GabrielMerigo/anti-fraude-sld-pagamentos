import { Blocklist } from '../entities/blocklist';

export abstract class BlocklistRepository {
  abstract findByTypeAndValue(type: string, value: string): Promise<Blocklist | null>;
  abstract findAll(): Promise<Blocklist[]>;
  abstract create(data: Omit<Blocklist, 'id' | 'createdAt'>): Promise<Blocklist>;
  abstract delete(id: string): Promise<void>;
}
