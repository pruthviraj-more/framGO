import type { Request, Response } from 'express';
import { logger } from '../utils/logger.js';

export interface RouteTarget {
  prefix: string;
  baseUrl: string;
  stripPrefix: string;
}

export function resolveUpstreamUrl(
  originalUrl: string,
  routes: readonly RouteTarget[]
): string | null {
  for (const route of routes) {
    if (originalUrl === route.prefix || originalUrl.startsWith(`${route.prefix}/`) || originalUrl.startsWith(`${route.prefix}?`)) {
      const stripped = originalUrl.slice(route.stripPrefix.length);
      return `${route.baseUrl}${stripped}`;
    }
  }
  return null;
}

export async function forwardRequest(
  req: Request,
  res: Response,
  routes: readonly RouteTarget[]
): Promise<void> {
  const targetUrl = resolveUpstreamUrl(req.originalUrl, routes);
  if (!targetUrl) {
    res.status(404).json({
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'No upstream microservice matched this route',
        correlationId: req.correlationId,
      },
    });
    return;
  }

  const headers: Record<string, string> = {
    'x-correlation-id': req.correlationId,
    'content-type': req.header('content-type') || 'application/json',
  };

  const authHeader = req.header('authorization');
  if (authHeader) {
    headers['authorization'] = authHeader;
  }
  const sigHeader = req.header('x-kinetic-signature');
  if (sigHeader) {
    headers['x-kinetic-signature'] = sigHeader;
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody && req.body !== undefined ? JSON.stringify(req.body) : undefined;

  try {
    const upstreamResponse = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      signal: AbortSignal.timeout(10000),
    });

    const responseText = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get('content-type');
    if (contentType) {
      res.setHeader('content-type', contentType);
    }

    res.status(upstreamResponse.status).send(responseText);
  } catch (err) {
    const error = err instanceof Error ? err : new Error('Upstream request failed');
    logger.error(
      'Upstream microservice request failed',
      { component: 'proxyService', correlationId: req.correlationId, targetUrl },
      error
    );
    res.status(502).json({
      error: {
        code: 'BAD_GATEWAY',
        message: 'Downstream service is temporarily unavailable',
        correlationId: req.correlationId,
      },
    });
  }
}
