import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptionsWithRequest } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Inject } from '@nestjs/common';
import { AUTH_REPOSITORY } from '../../auth.tokens';
import type { IAuthRepository } from '../../domain/repositories/auth.repository.interface';
import { Messages } from '../../../../shared/constants/messages.constants';
import type { JwtPayload } from '../../application/services/auth.service';
import { Request } from 'express';

/**
 * JWT Strategy for access token validation.
 * Also checks the token blacklist for invalidated tokens.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    @Inject(AUTH_REPOSITORY)
    private readonly authRepository: IAuthRepository,
  ) {
    const opts: StrategyOptionsWithRequest = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'default-secret',
      passReqToCallback: true,
    };
    super(opts);
  }

  async validate(req: Request, payload: JwtPayload) {
    // Extract the token from the header
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    // Check if token is blacklisted
    if (token) {
      const isBlacklisted = await this.authRepository.isTokenBlacklisted(token);
      if (isBlacklisted) {
        throw new UnauthorizedException(Messages.Auth.TOKEN_BLACKLISTED);
      }
    }

    // Find the user
    const user = await this.authRepository.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException(Messages.Auth.USER_NOT_FOUND);
    }
    if (!user.isActive) {
      throw new UnauthorizedException(Messages.Auth.USER_INACTIVE);
    }

    return user;
  }
}
