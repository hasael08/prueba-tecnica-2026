import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { LoginDto } from '../dto/login.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import type { TokenResponse } from '../dto/token-response.dto';

/**
 * Use Case: Login (authenticate user).
 * 1. Validate credentials
 * 2. Generate access + refresh token pair
 */
@Injectable()
export class LoginUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(dto: LoginDto): Promise<TokenResponse> {
    // 1. Validate credentials
    const user = await this.authService.validateCredentials(
      dto.username,
      dto.password,
    );

    if (!user) {
      throw new UnauthorizedException(Messages.Auth.INVALID_CREDENTIALS);
    }

    // 2. Generate tokens
    return this.authService.generateTokens(user);
  }
}
