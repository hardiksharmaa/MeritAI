export type Company = {
  id: string;
  name: string;
  ownerId: string;
};

export type Job = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  topCandidateLimit?: number | null;
  createdAt: string;
};

export type Candidate = {
  id: string;
  jobId: string;
  name: string;
  email: string;
  resumeUrl: string;
  parsedData?: Record<string, unknown> | null;
  createdAt: string;
};

export type MatchResult = {
  id: string;
  candidateId: string;
  jobId: string;
  semanticScore: number;
  skillScore: number;
  experienceScore: number;
  finalScore: number;
  explanation?: Record<string, unknown> | null;
  biasFlags?: Record<string, unknown> | null;
  createdAt: string;
};

export type AuthUser = {
  email: string;
  name?: string;
  role: 'admin' | 'recruiter' | 'tech';
};
