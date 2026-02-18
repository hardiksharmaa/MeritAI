import type { AuthUser } from '../types/auth.js';
import { HttpError } from '../utils/errors.js';
import { ensureUser } from '../repositories/user.repository.js';
import {
  createCompany,
  deleteCompany,
  getCompanyById,
  listCompaniesByOwner,
  updateCompany,
} from '../repositories/company.repository.js';

export const createCompanyForUser = async (user: AuthUser, name: string) => {
  const dbUser = await ensureUser(user.email, user.role);
  return createCompany(name, dbUser.id);
};

export const listCompaniesForUser = async (user: AuthUser) => {
  const dbUser = await ensureUser(user.email, user.role);
  return listCompaniesByOwner(dbUser.id);
};

export const getCompanyForUser = async (user: AuthUser, companyId: string) => {
  const dbUser = await ensureUser(user.email, user.role);
  const company = await getCompanyById(companyId, dbUser.id);

  if (!company) {
    throw new HttpError(404, 'Company not found');
  }

  return company;
};

export const updateCompanyForUser = async (user: AuthUser, companyId: string, name: string) => {
  const dbUser = await ensureUser(user.email, user.role);
  const company = await updateCompany(companyId, dbUser.id, name);

  if (!company) {
    throw new HttpError(404, 'Company not found');
  }

  return company;
};

export const deleteCompanyForUser = async (user: AuthUser, companyId: string) => {
  const dbUser = await ensureUser(user.email, user.role);
  const company = await deleteCompany(companyId, dbUser.id);

  if (!company) {
    throw new HttpError(404, 'Company not found');
  }

  return company;
};
