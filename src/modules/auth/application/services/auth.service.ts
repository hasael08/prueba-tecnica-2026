import { Injectable, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { AUTH_REPOSITORY } from '../../auth.tokens';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { UserEntity } from '../../infrastructure/persistence/entities/user.entity';
import type { TokenResponse } from '../dto/token-response.dto';

export interface JwtPayload {
  sub: number;
  username: string;
}

/**
 * Core authentication service.
 * Contains business logic for credential validation and token generation.
 */
@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Validate user credentials
   */
  async validateCredentials(
    username: string,
    password: string,
  ): Promise<UserEntity | null> {
    const user = await this.authRepository.findByUsername(username);
    if (!user) return null;
    if (!user.isActive) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return null;

    return user;
  }

  /**
   * Hash a password with bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Generate access + refresh token pair
   */
  async generateTokens(user: UserEntity): Promise<TokenResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
    };

    const accessExpiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRATION', '5m');
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload as any, {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: accessExpiresIn as any,
      }),
      this.jwtService.signAsync(payload as any, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpiresIn as any,
      }),
    ]);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: this.getExpirationSeconds(),
    };
  }

  /**
   * Verify a refresh token and return its payload
   */
  async verifyRefreshToken(token: string): Promise<JwtPayload | null> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });
      return payload;
    } catch {
      return null;
    }
  }

  /**
   * Blacklist a token (for logout/refresh)
   */
  async blacklistToken(token: string, userId: number): Promise<void> {
    try {
      const decoded = this.jwtService.decode(token) as { exp?: number };
      const expiresAt = decoded?.exp
        ? new Date(decoded.exp * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await this.authRepository.blacklistToken(token, userId, expiresAt);
    } catch {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await this.authRepository.blacklistToken(token, userId, expiresAt);
    }
  }

  /**
   * Get JWT expiration time in seconds
   */
  private getExpirationSeconds(): number {
    const expiration = this.configService.get<string>(
      'JWT_ACCESS_EXPIRATION',
      '5m',
    );
    const match = expiration.match(/^(\d+)(s|m|h|d)$/);
    if (!match) return 300;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return 300;
    }
  }
}
