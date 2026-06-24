import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard that protects routes with JWT Bearer authentication.
 * Validates the Bearer token in the Authorization header.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
