import { Router } from 'express';

import {
  createCompanyHandler,
  deleteCompanyHandler,
  getCompanyHandler,
  listCompaniesHandler,
  updateCompanyHandler,
} from '../controllers/company.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/async-handler.js';

export const companyRouter = Router();

companyRouter.use(requireAuth, requireRole('recruiter', 'admin'));

companyRouter.get('/', asyncHandler(listCompaniesHandler));
companyRouter.post('/', asyncHandler(createCompanyHandler));
companyRouter.get('/:companyId', asyncHandler(getCompanyHandler));
companyRouter.patch('/:companyId', asyncHandler(updateCompanyHandler));
companyRouter.delete('/:companyId', asyncHandler(deleteCompanyHandler));
