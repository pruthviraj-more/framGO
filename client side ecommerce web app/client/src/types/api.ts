export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  correlationId: string;
  timestamp: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  correlationId: string;
  details?: Record<string, string>;
}

