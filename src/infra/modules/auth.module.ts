import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { EncryptionAdapter } from 'src/domain/adapters/encryption.adapter';
import { TokenizationAdapter } from 'src/domain/adapters/tokenization.adapter';
import { LoginUseCase } from 'src/use-cases/auth/login.use-case';
import { SignupUseCase } from 'src/use-cases/auth/signup.use-case';
import { AuthController } from '../controllers/auth.controller';
import { AuthGuard } from '../guards/auth.guard';
import { BcryptEncryptionAdapter } from '../integrations/encryption/bcrypt.impl';
import { JwtTokenizationAdapter } from '../integrations/tokenization/jwt.impl';
import { DatabaseModule } from './database.module';

@Module({
  imports: [
    DatabaseModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get('JWT_EXPIRES_IN', '7d') },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    SignupUseCase,
    LoginUseCase,
    AuthGuard,
    {
      provide: TokenizationAdapter,
      useClass: JwtTokenizationAdapter,
    },
    {
      provide: EncryptionAdapter,
      useClass: BcryptEncryptionAdapter,
    },
  ],
  exports: [TokenizationAdapter, AuthGuard],
})
export class AuthModule {}
