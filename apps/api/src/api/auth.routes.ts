import { Router } from 'express';

import { getAdminProbe, getCurrentUser, issueInternalToken } from '../controllers/auth.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

export const authRouter = Router();

authRouter.post('/token', issueInternalToken);
authRouter.get('/me', requireAuth, getCurrentUser);
authRouter.get('/admin-only', requireAuth, requireRole('admin'), getAdminProbe);
