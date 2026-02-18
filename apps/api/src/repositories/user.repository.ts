import { eq, users } from '@meritai/db';

import { db } from '../config/db.js';
import type { UserRole } from '../types/auth.js';

export const findUserByEmail = async (email: string) => {
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0] ?? null;
};

export const createUser = async (email: string, role: UserRole) => {
  const result = await db
    .insert(users)
    .values({ email, role })
    .returning();

  return result[0];
};

export const ensureUser = async (email: string, role: UserRole) => {
  const existing = await findUserByEmail(email);
  if (existing) {
    return existing;
  }

  return createUser(email, role);
};
