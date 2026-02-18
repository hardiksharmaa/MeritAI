import { z } from 'zod';

import { userRoles } from '../types/auth.js';

export const issueTokenSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1).optional(),
  role: z.enum(userRoles).default('recruiter'),
});

export type IssueTokenInput = z.infer<typeof issueTokenSchema>;
