import { Body, Controller, Post } from '@nestjs/common';
import { LoginUseCase } from 'src/use-cases/auth/login.use-case';
import { SignupUseCase } from 'src/use-cases/auth/signup.use-case';
import { LoginDto } from '../dtos/auth/login.dto';
import { SignupDto } from '../dtos/auth/signup.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private signupUseCase: SignupUseCase,
    private loginUseCase: LoginUseCase,
  ) {}

  @Post('signup')
  async signup(@Body() dto: SignupDto) {
    return this.signupUseCase.execute(dto);
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }
}
