import { Router } from 'express';
import multer from 'multer';

import { uploadResumesHandler } from '../controllers/resume.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const resumeRouter = Router();

resumeRouter.use(requireAuth, requireRole('recruiter', 'admin'));

resumeRouter.post('/upload', upload.array('files', 20), asyncHandler(uploadResumesHandler));
