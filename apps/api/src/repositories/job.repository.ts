import { and, eq, inArray, jobPosts } from '@meritai/db';

import { db } from '../config/db.js';

export const createJobPost = async (input: {
  companyId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  topCandidateLimit?: number;
}) => {
  const result = await db
    .insert(jobPosts)
    .values({
      companyId: input.companyId,
      title: input.title,
      description: input.description,
      requiredSkills: input.requiredSkills,
      topCandidateLimit: input.topCandidateLimit,
    })
    .returning();

  return result[0];
};

export const listJobsByCompanyIds = async (companyIds: string[]) => {
  if (companyIds.length === 0) {
    return [];
  }

  return db.select().from(jobPosts).where(inArray(jobPosts.companyId, companyIds));
};

export const getJobById = async (jobId: string, companyIds: string[]) => {
  if (companyIds.length === 0) {
    return null;
  }

  const result = await db
    .select()
    .from(jobPosts)
    .where(and(eq(jobPosts.id, jobId), inArray(jobPosts.companyId, companyIds)))
    .limit(1);

  return result[0] ?? null;
};

export const updateJob = async (jobId: string, companyIds: string[], input: {
  title?: string;
  description?: string;
  requiredSkills?: string[];
  topCandidateLimit?: number;
}) => {
  if (companyIds.length === 0) {
    return null;
  }

  const result = await db
    .update(jobPosts)
    .set({
      ...(input.title ? { title: input.title } : {}),
      ...(input.description ? { description: input.description } : {}),
      ...(input.requiredSkills ? { requiredSkills: input.requiredSkills } : {}),
      ...(typeof input.topCandidateLimit === 'number'
        ? { topCandidateLimit: input.topCandidateLimit }
        : {}),
    })
    .where(and(eq(jobPosts.id, jobId), inArray(jobPosts.companyId, companyIds)))
    .returning();

  return result[0] ?? null;
};

export const deleteJob = async (jobId: string, companyIds: string[]) => {
  if (companyIds.length === 0) {
    return null;
  }

  const result = await db
    .delete(jobPosts)
    .where(and(eq(jobPosts.id, jobId), inArray(jobPosts.companyId, companyIds)))
    .returning();

  return result[0] ?? null;
};
