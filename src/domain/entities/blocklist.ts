export type ListEntryType = 'ip' | 'email' | 'device_id' | 'fingerprint' | 'bin';

export interface Blocklist {
  id: string;
  type: ListEntryType | string;
  value: string;
  reason: string | null;
  createdAt: Date;
  expiresAt: Date | null;
}
