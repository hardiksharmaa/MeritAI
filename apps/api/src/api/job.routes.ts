import { Router } from 'express';

import {
  createJobHandler,
  deleteJobHandler,
  getJobHandler,
  listJobsHandler,
  updateJobHandler,
} from '../controllers/job.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

export const jobRouter = Router();

jobRouter.use(requireAuth, requireRole('recruiter', 'admin'));

jobRouter.get('/', asyncHandler(listJobsHandler));
jobRouter.post('/', asyncHandler(createJobHandler));
jobRouter.get('/:jobId', asyncHandler(getJobHandler));
jobRouter.patch('/:jobId', asyncHandler(updateJobHandler));
jobRouter.delete('/:jobId', asyncHandler(deleteJobHandler));
