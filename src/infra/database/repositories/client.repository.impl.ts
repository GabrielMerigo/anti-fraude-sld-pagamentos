import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { Client } from 'src/domain/entities/client';
import { ClientRepository } from 'src/domain/repositories/client.repository';
import { clients } from '../drizzle/schema/clients.schema';
import { DrizzleService } from '../drizzle.service';

@Injectable()
export class ClientRepositoryDrizzle extends ClientRepository {
  constructor(private drizzle: DrizzleService) {
    super();
  }

  async findById(id: string): Promise<Client | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(clients)
      .where(eq(clients.id, id))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async findByEmail(email: string): Promise<Client | null> {
    const [result] = await this.drizzle.db
      .select()
      .from(clients)
      .where(eq(clients.email, email))
      .limit(1);

    return result ? this.toEntity(result) : null;
  }

  async create(data: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    const [created] = await this.drizzle.db
      .insert(clients)
      .values({
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        status: data.status,
        profileCompleted: data.profileCompleted,
      })
      .returning();

    return this.toEntity(created);
  }

  private toEntity(record: typeof clients.$inferSelect): Client {
    return {
      id: record.id,
      name: record.name,
      email: record.email,
      passwordHash: record.passwordHash,
      status: record.status as Client['status'],
      profileCompleted: record.profileCompleted,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
