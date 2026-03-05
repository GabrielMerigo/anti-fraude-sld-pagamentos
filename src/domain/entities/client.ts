export type ClientStatus = 'active' | 'inactive' | 'pending';

export interface Client {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  status: ClientStatus;
  profileCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
