import { ApiResponse } from '../types/api';
import { logger } from '../utils/logger';

export class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = (import.meta.env.VITE_API_BASE_URL as string) || '';
  }

  public async get<T>(endpoint: string, params?: Record<string, string>): Promise<ApiResponse<T>> {
    const correlationId = logger.createCorrelationId();
    logger.info('ApiClient', `GET ${endpoint}`, { params }, correlationId);

    if (this.baseUrl) {
      try {
        const url = new URL(`${this.baseUrl}${endpoint}`);
        if (params) {
          Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));
        }
        const response = await fetch(url.toString(), {
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
          },
        });
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
        const json = await response.json();
        return {
          success: true,
          data: json,
          correlationId,
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        logger.error('ApiClient', `GET ${endpoint} failed`, err, { endpoint }, correlationId);
        throw err;
      }
    }

    // Default mock pathway: simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 80));
    return {
      success: true,
      data: {} as T,
      correlationId,
      timestamp: new Date().toISOString(),
    };
  }

  public async post<T, B = unknown>(endpoint: string, body: B): Promise<ApiResponse<T>> {
    const correlationId = logger.createCorrelationId();
    logger.info('ApiClient', `POST ${endpoint}`, { body }, correlationId);

    if (this.baseUrl) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Correlation-Id': correlationId,
          },
          body: JSON.stringify(body),
        });
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
        }
        const json = await response.json();
        return {
          success: true,
          data: json,
          correlationId,
          timestamp: new Date().toISOString(),
        };
      } catch (err) {
        logger.error('ApiClient', `POST ${endpoint} failed`, err, { endpoint }, correlationId);
        throw err;
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
    return {
      success: true,
      data: body as unknown as T,
      correlationId,
      timestamp: new Date().toISOString(),
    };
  }
}

export const apiClient = new ApiClient();

