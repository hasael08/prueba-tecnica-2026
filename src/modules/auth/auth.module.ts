import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './presentation/controllers/auth.controller';
import { RegisterUseCase } from './application/use-cases/register.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { LogoutUseCase } from './application/use-cases/logout.use-case';
import { RefreshTokenUseCase } from './application/use-cases/refresh-token.use-case';
import { AuthService } from './application/services/auth.service';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';
import { AuthRepositoryImpl } from './infrastructure/persistence/auth.repository.impl';
import { UserEntity } from './infrastructure/persistence/entities/user.entity';
import { TokenBlacklistEntity } from './infrastructure/persistence/entities/token-blacklist.entity';
import { AUTH_REPOSITORY } from './auth.tokens';

/**
 * Authentication module (Hexagonal Architecture).
 * Controller → UseCase → Service → Port (IAuthRepository) ← Adapter (TypeORM)
 */
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_SECRET', 'default-jwt-secret'),
        signOptions: {
          expiresIn: config.get('JWT_ACCESS_EXPIRATION', '5m'),
        },
      }),
    }),
    TypeOrmModule.forFeature([UserEntity, TokenBlacklistEntity]),
  ],
  controllers: [AuthController],
  providers: [
    // Port → Adapter (Hexagonal: domain interface → infra implementation)
    { provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl },
    // Application service
    AuthService,
    // Use cases
    RegisterUseCase,
    LoginUseCase,
    LogoutUseCase,
    RefreshTokenUseCase,
    // Infrastructure
    JwtStrategy,
  ],
  exports: [JwtModule, PassportModule],
})
export class AuthModule {}
