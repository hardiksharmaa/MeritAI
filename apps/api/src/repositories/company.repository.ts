import { and, companies, eq } from '@meritai/db';

import { db } from '../config/db.js';

export const createCompany = async (name: string, ownerId: string) => {
  const result = await db
    .insert(companies)
    .values({ name, ownerId })
    .returning();

  return result[0];
};

export const listCompaniesByOwner = async (ownerId: string) => {
  return db.select().from(companies).where(eq(companies.ownerId, ownerId));
};

export const getCompanyById = async (companyId: string, ownerId: string) => {
  const result = await db
    .select()
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.ownerId, ownerId)))
    .limit(1);

  return result[0] ?? null;
};

export const updateCompany = async (companyId: string, ownerId: string, name: string) => {
  const result = await db
    .update(companies)
    .set({ name })
    .where(and(eq(companies.id, companyId), eq(companies.ownerId, ownerId)))
    .returning();

  return result[0] ?? null;
};

export const deleteCompany = async (companyId: string, ownerId: string) => {
  const result = await db
    .delete(companies)
    .where(and(eq(companies.id, companyId), eq(companies.ownerId, ownerId)))
    .returning();

  return result[0] ?? null;
};
