import { Injectable } from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { UserEntity } from '../../infrastructure/persistence/entities/user.entity';

/**
 * Use Case: Logout (invalidate tokens).
 * 1. Extract access token from request
 * 2. Add it to blacklist
 */
@Injectable()
export class LogoutUseCase {
  constructor(private readonly authService: AuthService) {}

  async execute(accessToken: string, user: UserEntity): Promise<void> {
    // Blacklist the current access token
    await this.authService.blacklistToken(accessToken, user.id);
  }
}
