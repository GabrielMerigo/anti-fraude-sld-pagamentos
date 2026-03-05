import { BadRequestException, Injectable } from '@nestjs/common';
import { EncryptionAdapter } from 'src/domain/adapters/encryption.adapter';
import { Client } from 'src/domain/entities/client';
import { ClientRepository } from 'src/domain/repositories/client.repository';

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export type SignupOutput = Omit<Client, 'passwordHash'>;

@Injectable()
export class SignupUseCase {
  constructor(
    private clientRepository: ClientRepository,
    private encryptionAdapter: EncryptionAdapter,
  ) {}

  async execute(input: SignupInput): Promise<SignupOutput> {
    const existing = await this.clientRepository.findByEmail(input.email);

    if (existing) {
      throw new BadRequestException('E-mail já cadastrado');
    }

    const passwordHash = await this.encryptionAdapter.hash(input.password);

    const client = await this.clientRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      status: 'pending',
      profileCompleted: false,
    });

    const { passwordHash: _, ...output } = client;
    return output;
  }
}
