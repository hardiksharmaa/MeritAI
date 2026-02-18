import type { Request, Response } from 'express';

import {
  createCompanyForUser,
  deleteCompanyForUser,
  getCompanyForUser,
  listCompaniesForUser,
  updateCompanyForUser,
} from '../services/company.service.js';
import { createCompanySchema, updateCompanySchema } from '../validators/company.validator.js';

export const createCompanyHandler = async (req: Request, res: Response) => {
  const parsed = createCompanySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const company = await createCompanyForUser(req.user!, parsed.data.name);
  return res.status(201).json({ company });
};

export const listCompaniesHandler = async (req: Request, res: Response) => {
  const companies = await listCompaniesForUser(req.user!);
  return res.status(200).json({ companies });
};

export const getCompanyHandler = async (req: Request, res: Response) => {
  const companyId = typeof req.params.companyId === 'string' ? req.params.companyId : req.params.companyId?.[0];
  if (!companyId) {
    return res.status(400).json({ message: 'Missing companyId' });
  }

  const company = await getCompanyForUser(req.user!, companyId);
  return res.status(200).json({ company });
};

export const updateCompanyHandler = async (req: Request, res: Response) => {
  const companyId = typeof req.params.companyId === 'string' ? req.params.companyId : req.params.companyId?.[0];
  if (!companyId) {
    return res.status(400).json({ message: 'Missing companyId' });
  }

  const parsed = updateCompanySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() });
  }

  const company = await updateCompanyForUser(req.user!, companyId, parsed.data.name);
  return res.status(200).json({ company });
};

export const deleteCompanyHandler = async (req: Request, res: Response) => {
  const companyId = typeof req.params.companyId === 'string' ? req.params.companyId : req.params.companyId?.[0];
  if (!companyId) {
    return res.status(400).json({ message: 'Missing companyId' });
  }

  const company = await deleteCompanyForUser(req.user!, companyId);
  return res.status(200).json({ company });
};
