import { pgTable, uuid, text, timestamp, jsonb, real, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  role: text('role').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  ownerId: uuid('owner_id').notNull(),
});

export const jobPosts = pgTable('job_posts', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  requiredSkills: jsonb('required_skills').notNull(),
  topCandidateLimit: integer('top_candidate_limit'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const candidates = pgTable('candidates', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  resumeUrl: text('resume_url').notNull(),
  parsedData: jsonb('parsed_data'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const matchResults = pgTable('match_results', {
  id: uuid('id').primaryKey().defaultRandom(),
  candidateId: uuid('candidate_id').notNull(),
  jobId: uuid('job_id').notNull(),
  semanticScore: real('semantic_score').notNull(),
  skillScore: real('skill_score').notNull(),
  experienceScore: real('experience_score').notNull(),
  finalScore: real('final_score').notNull(),
  explanation: jsonb('explanation'),
  biasFlags: jsonb('bias_flags'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
