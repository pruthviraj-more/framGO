import type { Request, Response, NextFunction } from 'express';

interface RateBucket {
  count: number;
  resetAt: number;
}

export class SlidingWindowRateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly buckets = new Map<string, RateBucket>();

  constructor(windowMs: number, maxRequests: number) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
  }

  consume(key: string, nowMs = Date.now()): { allowed: boolean; remaining: number } {
    const existing = this.buckets.get(key);
    if (!existing || nowMs >= existing.resetAt) {
      this.buckets.set(key, { count: 1, resetAt: nowMs + this.windowMs });
      return { allowed: true, remaining: this.maxRequests - 1 };
    }

    if (existing.count >= this.maxRequests) {
      return { allowed: false, remaining: 0 };
    }

    existing.count += 1;
    return { allowed: true, remaining: this.maxRequests - existing.count };
  }

  middleware = (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || 'unknown';
    const result = this.consume(clientIp);
    res.setHeader('x-ratelimit-remaining', String(result.remaining));
    if (!result.allowed) {
      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again shortly',
          correlationId: req.correlationId || 'unknown',
        },
      });
      return;
    }
    next();
  };
}
