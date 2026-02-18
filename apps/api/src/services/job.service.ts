import type { AuthUser } from '../types/auth.js';
import { HttpError } from '../utils/errors.js';
import { ensureUser } from '../repositories/user.repository.js';
import { listCompaniesByOwner } from '../repositories/company.repository.js';
import {
  createJobPost,
  deleteJob,
  getJobById,
  listJobsByCompanyIds,
  updateJob,
} from '../repositories/job.repository.js';

const getOwnedCompanyIds = async (user: AuthUser) => {
  const dbUser = await ensureUser(user.email, user.role);
  const companies = await listCompaniesByOwner(dbUser.id);
  return companies.map((company) => company.id);
};

export const listJobsForUser = async (user: AuthUser, companyId?: string) => {
  const companyIds = await getOwnedCompanyIds(user);

  if (companyId) {
    if (!companyIds.includes(companyId)) {
      throw new HttpError(404, 'Company not found');
    }

    return listJobsByCompanyIds([companyId]);
  }

  return listJobsByCompanyIds(companyIds);
};

export const createJobForUser = async (user: AuthUser, input: {
  companyId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  topCandidateLimit?: number;
}) => {
  const companyIds = await getOwnedCompanyIds(user);

  if (!companyIds.includes(input.companyId)) {
    throw new HttpError(404, 'Company not found');
  }

  return createJobPost(input);
};

export const getJobForUser = async (user: AuthUser, jobId: string) => {
  const companyIds = await getOwnedCompanyIds(user);
  const job = await getJobById(jobId, companyIds);

  if (!job) {
    throw new HttpError(404, 'Job not found');
  }

  return job;
};

export const updateJobForUser = async (user: AuthUser, jobId: string, input: {
  title?: string;
  description?: string;
  requiredSkills?: string[];
  topCandidateLimit?: number;
}) => {
  const companyIds = await getOwnedCompanyIds(user);
  const job = await updateJob(jobId, companyIds, input);

  if (!job) {
    throw new HttpError(404, 'Job not found');
  }

  return job;
};

export const deleteJobForUser = async (user: AuthUser, jobId: string) => {
  const companyIds = await getOwnedCompanyIds(user);
  const job = await deleteJob(jobId, companyIds);

  if (!job) {
    throw new HttpError(404, 'Job not found');
  }

  return job;
};
