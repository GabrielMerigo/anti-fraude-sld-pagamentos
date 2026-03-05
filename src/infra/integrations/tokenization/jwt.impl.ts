import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenizationAdapter, TokenPayload } from 'src/domain/adapters/tokenization.adapter';

@Injectable()
export class JwtTokenizationAdapter extends TokenizationAdapter {
  constructor(private jwtService: JwtService) {
    super();
  }

  generate(payload: TokenPayload): string {
    return this.jwtService.sign(payload);
  }

  verify(token: string): TokenPayload {
    return this.jwtService.verify<TokenPayload>(token);
  }

  decode(token: string): TokenPayload | null {
    try {
      return this.jwtService.decode(token);
    } catch {
      return null;
    }
  }
}
