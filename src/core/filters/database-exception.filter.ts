import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { ApiResponseDto } from '../../shared/dto/api-response.dto';

/**
 * Filter for database/TypeORM exceptions.
 * Converts QueryFailedError into user-friendly ApiResponseDto.
 */
@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const message = this.getUserFriendlyMessage(exception);
    const statusCode = this.getStatusCode(exception);

    const apiResponse = ApiResponseDto.error([message]);
    response.status(statusCode).json(apiResponse);
  }

  private getUserFriendlyMessage(exception: QueryFailedError): string {
    const errorMessage = exception.message.toLowerCase();

    // Unique constraint violations
    if (
      errorMessage.includes('unique') ||
      errorMessage.includes('duplicate')
    ) {
      if (errorMessage.includes('username')) {
        return 'El nombre de usuario ya está en uso.';
      }
      if (errorMessage.includes('name') || errorMessage.includes('nombre')) {
        return 'Ya existe un registro con ese nombre.';
      }
      return 'Ya existe un registro con esos datos. Por favor verifica la información.';
    }

    // Foreign key violations
    if (
      errorMessage.includes('foreign key') ||
      errorMessage.includes('fk_') ||
      errorMessage.includes('violates foreign key')
    ) {
      if (errorMessage.includes('category') || errorMessage.includes('categoria')) {
        return 'La categoría seleccionada no existe.';
      }
      return 'Hay una referencia a datos que no existen.';
    }

    // Not null violations
    if (
      errorMessage.includes('not null') ||
      errorMessage.includes('null value')
    ) {
      const fieldMatch = errorMessage.match(/column "([^"]+)"/);
      if (fieldMatch) {
        return `El campo "${fieldMatch[1]}" es obligatorio y no puede estar vacío.`;
      }
      return 'Faltan campos obligatorios.';
    }

    // Check constraint violations
    if (errorMessage.includes('check constraint')) {
      return 'Los datos proporcionados no cumplen con las reglas de validación.';
    }

    // Data type errors
    if (errorMessage.includes('invalid input syntax')) {
      return 'El formato de uno de los campos es inválido.';
    }

    return 'Ocurrió un error al procesar la información. Por favor verifica los datos.';
  }

  private getStatusCode(exception: QueryFailedError): number {
    const errorMessage = exception.message.toLowerCase();

    if (
      errorMessage.includes('unique') ||
      errorMessage.includes('duplicate')
    ) {
      return HttpStatus.CONFLICT;
    }

    if (
      errorMessage.includes('foreign key') ||
      errorMessage.includes('not null') ||
      errorMessage.includes('check constraint')
    ) {
      return HttpStatus.BAD_REQUEST;
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
