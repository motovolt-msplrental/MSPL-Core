import { Request, Response, NextFunction } from 'express';
import { createErrorResponse, HTTP_STATUS } from '@mspl/shared';
import { verifyToken, type JwtPayload } from '../lib/jwt.js';

// ─── Augment Express Request ─────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Required authentication — rejects the request if no valid Bearer token is present.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res
      .status(HTTP_STATUS.UNAUTHORIZED)
      .json(createErrorResponse('Authentication required'));
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    res
      .status(HTTP_STATUS.UNAUTHORIZED)
      .json(createErrorResponse('Invalid authorization header format. Use: Bearer <token>'));
    return;
  }

  const token = parts[1];

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'TokenExpiredError'
        ? 'Token has expired'
        : 'Invalid or malformed token';

    res.status(HTTP_STATUS.UNAUTHORIZED).json(createErrorResponse(message));
  }
}

/**
 * Optional authentication — attaches user info if a valid token is present,
 * but does **not** reject the request when no token is sent.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    next();
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length === 2 && parts[0] === 'Bearer') {
    try {
      req.user = verifyToken(parts[1]);
    } catch {
      // Silently ignore — this is optional auth
    }
  }

  next();
}

/**
 * Role-based access control — must be used **after** `authenticate`.
 * Rejects the request if the authenticated user does not have one of the allowed roles.
 *
 * @example
 * ```ts
 * router.delete('/admin-only', authenticate, requireRole('ADMIN'), handler);
 * ```
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res
        .status(HTTP_STATUS.UNAUTHORIZED)
        .json(createErrorResponse('Authentication required'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res
        .status(HTTP_STATUS.FORBIDDEN)
        .json(createErrorResponse('Insufficient permissions'));
      return;
    }

    next();
  };
}
