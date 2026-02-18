import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import type { AuthUser, UserRole } from '../types/auth.js';

const unauthorized = (res: Response, message = 'Unauthorized') => {
  res.status(401).json({ message });
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const bearerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : undefined;

  const cookieToken = req.cookies?.meritai_token;
  const token = bearerToken ?? cookieToken;

  if (!token) {
    return unauthorized(res, 'Missing authentication token');
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUser;
    req.user = decoded;
    return next();
  } catch {
    return unauthorized(res, 'Invalid or expired token');
  }
};

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return unauthorized(res, 'Missing authenticated user');
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden for this role' });
    }

    return next();
  };
};
