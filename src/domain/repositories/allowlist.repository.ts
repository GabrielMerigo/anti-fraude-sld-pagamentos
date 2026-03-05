import { Allowlist } from '../entities/allowlist';

export abstract class AllowlistRepository {
  abstract findByTypeAndValue(type: string, value: string): Promise<Allowlist | null>;
  abstract findAll(): Promise<Allowlist[]>;
  abstract create(data: Omit<Allowlist, 'id' | 'createdAt'>): Promise<Allowlist>;
  abstract delete(id: string): Promise<void>;
}
