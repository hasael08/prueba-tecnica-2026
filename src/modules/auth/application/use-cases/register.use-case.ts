import { Injectable, ConflictException, Inject } from '@nestjs/common';
import { AUTH_REPOSITORY } from '../../auth.tokens';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { AuthService } from '../services/auth.service';
import { RegisterDto } from '../dto/register.dto';
import { Messages } from '../../../../shared/constants/messages.constants';

/**
 * Use Case: Register a new user.
 * 1. Check if username is available
 * 2. Hash password with bcrypt
 * 3. Create user in DB
 */
@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    private readonly authService: AuthService,
  ) {}

  async execute(dto: RegisterDto) {
    // 1. Check if username already exists
    const exists = await this.authRepository.usernameExists(dto.username);
    if (exists) {
      throw new ConflictException(Messages.Auth.USERNAME_TAKEN(dto.username));
    }

    // 2. Hash password
    const hashedPassword = await this.authService.hashPassword(dto.password);

    // 3. Create user
    const user = await this.authRepository.createUser(
      dto.username,
      hashedPassword,
    );

    // Return user data without password
    return {
      id: user.id,
      username: user.username,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
