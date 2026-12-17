import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveUpstreamUrl, type RouteTarget } from '../src/services/proxyService.js';
import { SlidingWindowRateLimiter } from '../src/middleware/rateLimiter.js';

describe('API Gateway Routing & Rate Limiter', () => {
  const routes: RouteTarget[] = [
    { prefix: '/api/v1/auth', baseUrl: 'http://localhost:4001', stripPrefix: '/api/v1' },
    { prefix: '/api/v1/payments', baseUrl: 'http://localhost:4005', stripPrefix: '/api/v1' },
  ];

  it('resolves upstream service URLs accurately', () => {
    assert.equal(
      resolveUpstreamUrl('/api/v1/auth/login', routes),
      'http://localhost:4001/auth/login'
    );
    assert.equal(
      resolveUpstreamUrl('/api/v1/payments/intents', routes),
      'http://localhost:4005/payments/intents'
    );
    assert.equal(resolveUpstreamUrl('/api/v1/unknown/path', routes), null);
  });

  it('enforces sliding window rate limits per client key', () => {
    const limiter = new SlidingWindowRateLimiter(60000, 2);
    const now = 1000000;

    assert.equal(limiter.consume('127.0.0.1', now).allowed, true);
    assert.equal(limiter.consume('127.0.0.1', now + 100).allowed, true);
    assert.equal(limiter.consume('127.0.0.1', now + 200).allowed, false);
    assert.equal(limiter.consume('127.0.0.1', now + 61000).allowed, true);
  });
});
