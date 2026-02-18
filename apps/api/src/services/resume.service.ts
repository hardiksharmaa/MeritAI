import path from 'path';

import { supabase, supabaseBucket } from '../config/supabase.js';
import { createCandidate } from '../repositories/candidate.repository.js';
import { getJobForUser } from './job.service.js';
import type { AuthUser } from '../types/auth.js';
import { HttpError } from '../utils/errors.js';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const sanitizeFileName = (input: string) => {
  return input.replace(/[^a-zA-Z0-9._-]/g, '_');
};

export const uploadResumesForJob = async (user: AuthUser, payload: {
  jobId: string;
  candidates: { name: string; email: string }[];
  files: Express.Multer.File[];
}) => {
  if (payload.files.length === 0) {
    throw new HttpError(400, 'No files uploaded');
  }

  if (payload.files.length !== payload.candidates.length) {
    throw new HttpError(400, 'Candidates metadata count must match file count');
  }

  await getJobForUser(user, payload.jobId);

  const uploaded = [];

  for (let index = 0; index < payload.files.length; index += 1) {
    const file = payload.files[index];
    const candidate = payload.candidates[index];

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new HttpError(400, `File ${file.originalname} exceeds 5MB`);
    }

    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new HttpError(400, `Unsupported file type: ${file.originalname}`);
    }

    const extension = path.extname(file.originalname) || '.pdf';
    const safeName = sanitizeFileName(file.originalname);
    const objectKey = `resumes/${payload.jobId}/${Date.now()}-${index}-${safeName}`;

    const { error } = await supabase.storage
      .from(supabaseBucket)
      .upload(objectKey, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new HttpError(500, 'Upload failed', error);
    }

    const { data } = supabase.storage.from(supabaseBucket).getPublicUrl(objectKey);

    const candidateRecord = await createCandidate({
      jobId: payload.jobId,
      name: candidate.name,
      email: candidate.email,
      resumeUrl: data.publicUrl,
    });

    uploaded.push(candidateRecord);
  }

  return uploaded;
};
