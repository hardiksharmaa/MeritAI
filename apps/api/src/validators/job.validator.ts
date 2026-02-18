import { z } from 'zod';

export const createJobSchema = z.object({
  companyId: z.string().uuid(),
  title: z.string().min(2),
  description: z.string().min(10),
  requiredSkills: z.array(z.string().min(1)).min(1),
  topCandidateLimit: z.number().int().min(1).max(500).optional(),
});

export const updateJobSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  requiredSkills: z.array(z.string().min(1)).min(1).optional(),
  topCandidateLimit: z.number().int().min(1).max(500).optional(),
});
