import type { Request, Response } from 'express';

import {
  createJobForUser,
  deleteJobForUser,
  getJobForUser,
  listJobsForUser,
  updateJobForUser,
} from '../services/job.service.js';
import { createJobSchema, updateJobSchema } from '../validators/job.validator.js';

export const listJobsHandler = async (req: Request, res: Response) => {
  const companyId = typeof req.query.companyId === 'string' ? req.query.companyId : undefined;
  const jobs = await listJobsForUser(req.user!, companyId);
  return res.status(200).json({ jobs });
};

export const createJobHandler = async (req: Request, res: Response) => {
  const parsed = createJobSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const job = await createJobForUser(req.user!, parsed.data);
  return res.status(201).json({ job });
};

export const getJobHandler = async (req: Request, res: Response) => {
  const jobId = typeof req.params.jobId === 'string' ? req.params.jobId : req.params.jobId?.[0];
  if (!jobId) {
    return res.status(400).json({ message: 'Missing jobId' });
  }

  const job = await getJobForUser(req.user!, jobId);
  return res.status(200).json({ job });
};

export const updateJobHandler = async (req: Request, res: Response) => {
  const jobId = typeof req.params.jobId === 'string' ? req.params.jobId : req.params.jobId?.[0];
  if (!jobId) {
    return res.status(400).json({ message: 'Missing jobId' });
  }

  const parsed = updateJobSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const job = await updateJobForUser(req.user!, jobId, parsed.data);
  return res.status(200).json({ job });
};

export const deleteJobHandler = async (req: Request, res: Response) => {
  const jobId = typeof req.params.jobId === 'string' ? req.params.jobId : req.params.jobId?.[0];
  if (!jobId) {
    return res.status(400).json({ message: 'Missing jobId' });
  }

  const job = await deleteJobForUser(req.user!, jobId);
  return res.status(200).json({ job });
};
