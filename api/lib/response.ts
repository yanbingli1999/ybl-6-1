import type { ApiResponse } from '../../shared/types.js';

export function success<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    error: null,
  };
}

export function error<T = never>(message: string, statusCode = 400): {
  response: ApiResponse<T>;
  statusCode: number;
} {
  return {
    response: {
      success: false,
      data: null,
      error: message,
    },
    statusCode,
  };
}
