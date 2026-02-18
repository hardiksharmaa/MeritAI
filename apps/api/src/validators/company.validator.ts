import { z } from 'zod';

export const createCompanySchema = z.object({
  name: z.string().min(2),
});

export const updateCompanySchema = z.object({
  name: z.string().min(2),
});
