export const userRoles = ['admin', 'recruiter', 'tech'] as const;

export type UserRole = (typeof userRoles)[number];

export type AuthUser = {
  sub: string;
  email: string;
  name?: string;
  role: UserRole;
};
