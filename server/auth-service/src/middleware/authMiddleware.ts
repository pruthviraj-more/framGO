import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { AuthenticationError, AuthorizationError } from '../utils/errors.js';
import type { UserRole } from '../models/User.js';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtAccessPayload {
  sub: string;
  email: string;
  role: UserRole;
}

function isJwtAccessPayload(payload: string | jwt.JwtPayload): payload is JwtAccessPayload {
  if (typeof payload === 'string') {
    return false;
  }
  return (
    typeof payload.sub === 'string' &&
    typeof payload['email'] === 'string' &&
    typeof payload['role'] === 'string'
  );
}

export function authenticateJwt(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.header('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(new AuthenticationError('Missing or invalid Authorization header'));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new AuthenticationError('Empty bearer token'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (!isJwtAccessPayload(decoded)) {
      next(new AuthenticationError('Malformed access token payload'));
      return;
    }
    req.user = {
      userId: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
    next();
  } catch (err) {
    const message = err instanceof jwt.TokenExpiredError ? 'Access token expired' : 'Invalid access token';
    next(new AuthenticationError(message));
  }
}

export function requireRole(allowedRoles: readonly UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AuthenticationError('Authentication required'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AuthorizationError('You do not have permission to perform this action'));
      return;
    }
    next();
  };
}
