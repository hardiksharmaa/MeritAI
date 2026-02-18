import type { Request, Response } from 'express';

import { uploadResumesForJob } from '../services/resume.service.js';
import { resumeUploadSchema } from '../validators/resume.validator.js';

export const uploadResumesHandler = async (req: Request, res: Response) => {
  const candidatesRaw = req.body.candidates;

  let candidates: { name: string; email: string }[] = [];
  if (typeof candidatesRaw === 'string') {
    try {
      candidates = JSON.parse(candidatesRaw);
    } catch {
      return res.status(400).json({ message: 'Invalid candidates JSON payload' });
    }
  } else if (Array.isArray(candidatesRaw)) {
    candidates = candidatesRaw;
  }

  const parsed = resumeUploadSchema.safeParse({
    jobId: req.body.jobId,
    candidates,
  });

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const files = Array.isArray(req.files) ? req.files : [];
  const uploaded = await uploadResumesForJob(req.user!, {
    jobId: parsed.data.jobId,
    candidates: parsed.data.candidates,
    files,
  });

  return res.status(201).json({ candidates: uploaded, scan: 'pending' });
};
