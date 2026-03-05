import { Injectable, UnauthorizedException } from '@nestjs/common';
import { EncryptionAdapter } from 'src/domain/adapters/encryption.adapter';
import { TokenizationAdapter } from 'src/domain/adapters/tokenization.adapter';
import { ClientRepository } from 'src/domain/repositories/client.repository';

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  accessToken: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    private clientRepository: ClientRepository,
    private encryptionAdapter: EncryptionAdapter,
    private tokenizationAdapter: TokenizationAdapter,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const client = await this.clientRepository.findByEmail(input.email);

    if (!client) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const isValid = await this.encryptionAdapter.compare(input.password, client.passwordHash);

    if (!isValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const accessToken = this.tokenizationAdapter.generate({
      sub: client.id,
      email: client.email,
    });

    return { accessToken };
  }
}
