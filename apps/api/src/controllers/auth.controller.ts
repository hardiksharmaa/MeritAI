import type { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';
import { issueTokenSchema } from '../validators/auth.validator.js';

export const issueInternalToken = (req: Request, res: Response) => {
  const internalKey = req.header('x-internal-api-key');

  if (!internalKey || internalKey !== env.INTERNAL_API_KEY) {
    return res.status(401).json({ message: 'Invalid internal API key' });
  }

  const parsed = issueTokenSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const token = jwt.sign(
    {
      sub: parsed.data.userId,
      email: parsed.data.email,
      name: parsed.data.name,
      role: parsed.data.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] },
  );

  return res.status(200).json({
    token,
    tokenType: 'Bearer',
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

export const getCurrentUser = (req: Request, res: Response) => {
  return res.status(200).json({ user: req.user });
};

export const getAdminProbe = (_req: Request, res: Response) => {
  return res.status(200).json({ message: 'Admin route is accessible' });
};
