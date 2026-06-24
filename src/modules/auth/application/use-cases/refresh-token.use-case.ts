import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { AUTH_REPOSITORY } from '../../auth.tokens';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import type { TokenResponse } from '../dto/token-response.dto';

/**
 * Use Case: Refresh Token.
 * 1. Verify the refresh token
 * 2. Invalidate the old refresh token (blacklist)
 * 3. Generate a new token pair
 */
@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly authService: AuthService,
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
  ) {}

  async execute(dto: RefreshTokenDto): Promise<TokenResponse> {
    // 1. Verify the refresh token
    const payload = await this.authService.verifyRefreshToken(dto.refresh_token);
    if (!payload) {
      throw new UnauthorizedException(Messages.Auth.TOKEN_INVALID);
    }

    // 2. Check if the refresh token is blacklisted
    const isBlacklisted = await this.authRepository.isTokenBlacklisted(
      dto.refresh_token,
    );
    if (isBlacklisted) {
      throw new UnauthorizedException(Messages.Auth.TOKEN_BLACKLISTED);
    }

    // 3. Find the user
    const user = await this.authRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException(Messages.Auth.USER_NOT_FOUND);
    }

    // 4. Blacklist the old refresh token
    await this.authService.blacklistToken(dto.refresh_token, user.id);

    // 5. Generate new token pair
    return this.authService.generateTokens(user);
  }
}
