import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto } from '../../shared/dto/api-response.dto';

/**
 * Global catch-all filter for unhandled exceptions.
 * Converts any exception into a standard ApiResponseDto.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message || message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorDetails =
      process.env.NODE_ENV === 'development'
        ? {
            stack: exception instanceof Error ? exception.stack : undefined,
            type:
              exception instanceof Error
                ? exception.name
                : typeof exception,
          }
        : undefined;

    this.logger.error(
      `Unhandled Exception: ${request.method} ${request.url} — ${message}`,
      exception instanceof Error ? exception.stack : JSON.stringify(exception),
    );

    const apiResponse = ApiResponseDto.error(
      Array.isArray(message) ? message : [message],
      undefined,
      errorDetails,
    );

    response.status(status).json(apiResponse);
  }
}
