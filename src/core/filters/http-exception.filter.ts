import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto } from '../../shared/dto/api-response.dto';

/**
 * Filter for HTTP exceptions from NestJS.
 * Converts HttpException into standard ApiResponseDto format.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || 'Error';

    this.logger.error(
      `HTTP ${status} Error: ${request.method} ${request.url} — ${JSON.stringify(message)}`,
      exception.stack,
    );

    const errorDetails =
      process.env.NODE_ENV === 'development'
        ? { stack: exception.stack, details: exceptionResponse }
        : undefined;

    const apiResponse = ApiResponseDto.error(
      Array.isArray(message) ? message : [message],
      undefined,
      errorDetails,
    );

    response.status(status).json(apiResponse);
  }
}
