import { z } from 'zod';

export const resumeUploadSchema = z.object({
  jobId: z.string().uuid(),
  candidates: z.array(
    z.object({
      name: z.string().min(2),
      email: z.string().email(),
    }),
  ),
});

export type ResumeUploadInput = z.infer<typeof resumeUploadSchema>;
