import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { EncryptionAdapter } from 'src/domain/adapters/encryption.adapter';

@Injectable()
export class BcryptEncryptionAdapter extends EncryptionAdapter {
  private readonly saltRounds = 10;

  async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  async compare(plainText: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plainText, hashed);
  }
}
