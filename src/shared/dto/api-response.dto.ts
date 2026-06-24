/**
 * API Response status codes
 */
export enum ResponseStatus {
  /** Successful operation */
  SUCCESS = 'success',

  /** Warning - operation completed with observations */
  WARNING = 'warning',

  /** Error - operation failed */
  ERROR = 'error',
}

/**
 * Standard API response wrapper
 *
 * @template T - Type of data in the response
 */
export class ApiResponseDto<T = any> {
  /** Response status */
  status: ResponseStatus;

  /** Response data (null on error) */
  data: T | null;

  /** Informational, warning, or error messages */
  messages: string[];

  /** Response timestamp */
  timestamp: string;

  /** Specific error code (optional) */
  errorCode?: string;

  /** Technical error detail (development only) */
  errorDetails?: any;

  // ── Pagination fields (only for list responses) ──

  /** Total records (not current page) */
  total?: number;

  /** Current page number */
  page?: number;

  /** Items per page */
  limit?: number;

  /** Total available pages */
  totalPages?: number;

  constructor(
    status: ResponseStatus,
    data: T | null,
    messages: string[],
    errorCode?: string,
    errorDetails?: any,
  ) {
    this.status = status;
    this.data = data;
    this.messages = messages;
    this.timestamp = new Date().toISOString();
    this.errorCode = errorCode;
    if (errorDetails) {
      this.errorDetails = errorDetails;
    }
  }

  /**
   * Creates a successful response
   */
  static success<T>(
    data: T,
    messages: string[] = ['Operación exitosa'],
  ): ApiResponseDto<T> {
    return new ApiResponseDto(ResponseStatus.SUCCESS, data, messages);
  }

  /**
   * Creates a paginated successful response
   */
  static paginated<T>(
    items: T[],
    total: number,
    page: number,
    limit: number,
    messages: string[] = ['Operación exitosa'],
  ): ApiResponseDto<T[]> {
    const dto = new ApiResponseDto<T[]>(
      ResponseStatus.SUCCESS,
      items,
      messages,
    );
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    dto.totalPages = Math.ceil(total / limit);
    return dto;
  }

  /**
   * Creates a warning response
   */
  static warning<T>(data: T, messages: string[]): ApiResponseDto<T> {
    return new ApiResponseDto(ResponseStatus.WARNING, data, messages);
  }

  /**
   * Creates an error response
   */
  static error(
    messages: string[],
    errorCode?: string,
    errorDetails?: any,
  ): ApiResponseDto<null> {
    return new ApiResponseDto(
      ResponseStatus.ERROR,
      null,
      messages,
      errorCode,
      errorDetails,
    );
  }
}
