'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DashboardHeader } from '@/components/dashboard-header';
import { apiFetch } from '@/lib/api';
import type { Company, Job } from '@/lib/types';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session } = useSession();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [companiesRes, jobsRes] = await Promise.all([
          apiFetch<{ companies: Company[] }>('/api/v1/companies'),
          apiFetch<{ jobs: Job[] }>('/api/v1/jobs'),
        ]);
        setCompanies(companiesRes.companies);
        setJobs(jobsRes.jobs);
      } catch {
        // wait for API session
      } finally {
        setLoading(false);
      }
    };
    const t = setTimeout(load, 800);
    return () => clearTimeout(t);
  }, []);

  const firstName = session?.user?.name?.split(' ')[0] || 'Recruiter';
  const jobsWithoutCandidates = jobs; // All jobs need candidates initially
  const hasSetup = companies.length > 0;

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--ink)]">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Here&apos;s what&apos;s happening with your hiring pipeline.
        </p>
      </div>

      <DashboardHeader title="" />

      {/* Pipeline Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <Link href="/dashboard/jobs" className="text-xs text-[var(--accent)] hover:underline font-medium">View all</Link>
          </div>
          <p className="text-2xl font-semibold text-[var(--ink)]">
            {loading ? <span className="inline-block h-7 w-10 rounded bg-[var(--bg-tertiary)] animate-pulse" /> : jobs.length}
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">Active Openings</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--warning-light)] text-[var(--warning)]">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <Link href="/dashboard/candidates" className="text-xs text-[var(--accent)] hover:underline font-medium">View all</Link>
          </div>
          <p className="text-2xl font-semibold text-[var(--ink)]">
            {loading ? <span className="inline-block h-7 w-10 rounded bg-[var(--bg-tertiary)] animate-pulse" /> : '\u2014'}
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">Candidates in Pipeline</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--success-light)] text-[var(--success)]">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-semibold text-[var(--ink)]">
            {loading ? <span className="inline-block h-7 w-10 rounded bg-[var(--bg-tertiary)] animate-pulse" /> : '\u2014'}
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">Screened & Ranked</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--danger-light)] text-[var(--danger)]">
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-semibold text-[var(--ink)]">
            {loading ? <span className="inline-block h-7 w-10 rounded bg-[var(--bg-tertiary)] animate-pulse" /> : jobsWithoutCandidates.length}
          </p>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">Need Resumes</p>
        </div>
      </div>

      {/* Onboarding / Getting Started */}
      {!loading && !hasSetup && (
        <div className="card p-8 border-[var(--accent)] border-dashed">
          <div className="max-w-xl mx-auto text-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[var(--accent-light)] text-[var(--accent)] mx-auto mb-4">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-[var(--ink)]">Let&apos;s get your first opening live</h2>
            <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed max-w-md mx-auto">
              Three steps to stop screening manually: set up your client, post the opening, and upload the resumes you&apos;ve received. AI handles the rest.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3 text-left">
              <Link href="/dashboard/companies" className="card p-4 hover:border-[var(--border-hover)] transition-colors group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--accent)] text-white text-xs font-bold">1</span>
                  <span className="text-sm font-semibold text-[var(--ink)]">Add Client</span>
                </div>
                <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">Set up the company you&apos;re recruiting for.</p>
              </Link>

              <Link href="/dashboard/jobs" className="card p-4 hover:border-[var(--border-hover)] transition-colors group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--bg-tertiary)] text-[var(--ink-secondary)] text-xs font-bold">2</span>
                  <span className="text-sm font-semibold text-[var(--ink)]">Post Opening</span>
                </div>
                <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">Define the role, skills, and how many candidates to shortlist.</p>
              </Link>

              <Link href="/dashboard/candidates" className="card p-4 hover:border-[var(--border-hover)] transition-colors group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--bg-tertiary)] text-[var(--ink-secondary)] text-xs font-bold">3</span>
                  <span className="text-sm font-semibold text-[var(--ink)]">Upload Resumes</span>
                </div>
                <p className="text-xs text-[var(--ink-tertiary)] leading-relaxed">Drop all received applications. AI scores each one.</p>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Openings Needing Attention + Quick Actions */}
      {hasSetup && (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Openings needing attention */}
          <div className="card p-6 lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-[var(--ink)] uppercase tracking-wide">
                Openings Needing Attention
              </h2>
              <Link href="/dashboard/jobs" className="text-xs font-medium text-[var(--accent)] hover:underline">
                All openings
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-lg bg-[var(--bg-tertiary)] animate-pulse" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <svg width="40" height="40" className="text-[var(--ink-tertiary)] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-[var(--ink-tertiary)] mb-3">No openings yet</p>
                <Link href="/dashboard/jobs" className="btn btn-primary btn-sm">Post Your First Opening</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {jobs.slice(0, 5).map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3 hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-[var(--ink)] truncate">{job.title}</p>
                        <span className="badge badge-danger text-xs">No resumes</span>
                      </div>
                      {(job.requiredSkills ?? []).length > 0 && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {(job.requiredSkills ?? []).slice(0, 3).map((skill) => (
                            <span key={skill} className="badge badge-neutral text-xs">{skill}</span>
                          ))}
                          {(job.requiredSkills ?? []).length > 3 && (
                            <span className="text-xs text-[var(--ink-tertiary)]">
                              +{(job.requiredSkills ?? []).length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <Link
                      href="/dashboard/candidates"
                      className="btn btn-primary btn-sm ml-3 shrink-0"
                    >
                      Upload Resumes
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recruiter Quick Actions */}
          <div className="card p-6 lg:col-span-2">
            <h2 className="text-sm font-semibold text-[var(--ink)] uppercase tracking-wide mb-4">
              Quick Actions
            </h2>
            <div className="flex flex-col gap-2">
              <Link
                href="/dashboard/jobs"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--ink)] transition-colors"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </span>
                <span className="font-medium">Post New Opening</span>
              </Link>
              <Link
                href="/dashboard/candidates"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--ink)] transition-colors"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--warning-light)] text-[var(--warning)]">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </span>
                <span className="font-medium">Upload Resumes</span>
              </Link>
              <Link
                href="/dashboard/companies"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--ink)] transition-colors"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] text-[var(--ink-secondary)]">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                  </svg>
                </span>
                <span className="font-medium">Add Client Company</span>
              </Link>
            </div>

            {/* Tip card */}
            <div className="mt-6 rounded-lg bg-[var(--accent-light)] p-4">
              <p className="text-xs font-semibold text-[var(--accent)] uppercase tracking-wide mb-1">Recruiter Tip</p>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                Upload all received resumes at once. MeritAI will parse each one and match against your job requirements automatically.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
