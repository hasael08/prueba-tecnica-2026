import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { RegisterUseCase } from '../../application/use-cases/register.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/refresh-token.use-case';
import { RegisterDto } from '../../application/dto/register.dto';
import { LoginDto } from '../../application/dto/login.dto';
import { RefreshTokenDto } from '../../application/dto/refresh-token.dto';
import { ApiResponseDto } from '../../../../shared/dto/api-response.dto';
import { Messages } from '../../../../shared/constants/messages.constants';
import { JwtAuthGuard } from '../../../../core/guards/jwt-auth.guard';
import { CurrentUser } from '../../../../shared/decorators/current-user.decorator';
import { UserEntity } from '../../infrastructure/persistence/entities/user.entity';

/**
 * Authentication controller.
 * Handles register, login, logout, and token refresh.
 */
@ApiTags('Auth')
@Controller('auth/v1')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
  ) {}

  /**
   * Register a new user
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar usuario' })
  @ApiResponse({ status: 201, description: 'Usuario registrado exitosamente' })
  @ApiResponse({ status: 409, description: 'Nombre de usuario ya existe' })
  async register(@Body() dto: RegisterDto): Promise<ApiResponseDto<any>> {
    const result = await this.registerUseCase.execute(dto);
    return ApiResponseDto.success(result, [Messages.Auth.REGISTER_SUCCESS]);
  }

  /**
   * Login and obtain JWT tokens
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiResponse({ status: 200, description: 'Login exitoso' })
  @ApiResponse({ status: 401, description: 'Credenciales incorrectas' })
  async login(@Body() dto: LoginDto): Promise<ApiResponseDto<any>> {
    const result = await this.loginUseCase.execute(dto);
    return ApiResponseDto.success(result, [Messages.Auth.LOGIN_SUCCESS]);
  }

  /**
   * Logout and invalidate the current token
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cerrar sesión' })
  @ApiResponse({ status: 200, description: 'Sesión cerrada exitosamente' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  async logout(
    @Req() req: Request,
    @CurrentUser() user: UserEntity,
  ): Promise<ApiResponseDto<any>> {
    const token = req.headers.authorization?.replace('Bearer ', '') || '';
    await this.logoutUseCase.execute(token, user);
    return ApiResponseDto.success(null, [Messages.Auth.LOGOUT_SUCCESS]);
  }

  /**
   * Refresh tokens — generate a new pair and invalidate the old refresh token
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refrescar token' })
  @ApiResponse({ status: 200, description: 'Token renovado exitosamente' })
  @ApiResponse({
    status: 401,
    description: 'Token inválido o expirado',
  })
  async refresh(
    @Body() dto: RefreshTokenDto,
  ): Promise<ApiResponseDto<any>> {
    const result = await this.refreshTokenUseCase.execute(dto);
    return ApiResponseDto.success(result, [Messages.Auth.TOKEN_REFRESHED]);
  }
}
