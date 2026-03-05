export interface TokenPayload {
  sub: string;
  email: string;
}

export abstract class TokenizationAdapter {
  abstract generate(payload: TokenPayload): string;
  abstract verify(token: string): TokenPayload;
  abstract decode(token: string): TokenPayload | null;
}
