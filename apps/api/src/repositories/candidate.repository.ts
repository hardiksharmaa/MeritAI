import { candidates } from '@meritai/db';

import { db } from '../config/db.js';

export const createCandidate = async (input: {
  jobId: string;
  name: string;
  email: string;
  resumeUrl: string;
}) => {
  const result = await db
    .insert(candidates)
    .values({
      jobId: input.jobId,
      name: input.name,
      email: input.email,
      resumeUrl: input.resumeUrl,
    })
    .returning();

  return result[0];
};
