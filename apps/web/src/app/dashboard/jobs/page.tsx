'use client';

import { useEffect, useState, useCallback } from 'react';
import { DashboardHeader } from '@/components/dashboard-header';
import { apiFetch } from '@/lib/api';
import type { Company, Job } from '@/lib/types';

const parseSkills = (raw: string) =>
  raw.split(',').map((s) => s.trim()).filter(Boolean);

export default function JobsPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterCompany, setFilterCompany] = useState<string>('');

  // Form state
  const [companyId, setCompanyId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [topLimit, setTopLimit] = useState('');

  // Edit limit state
  const [editLimitId, setEditLimitId] = useState<string | null>(null);
  const [editLimitValue, setEditLimitValue] = useState('');

  const load = useCallback(async () => {
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        apiFetch<{ companies: Company[] }>('/api/v1/companies'),
        apiFetch<{ jobs: Job[] }>('/api/v1/jobs'),
      ]);
      setCompanies(companiesRes.companies);
      setJobs(jobsRes.jobs);
      if (!companyId && companiesRes.companies.length > 0) {
        setCompanyId(companiesRes.companies[0].id);
      }
    } catch {
      // wait for session
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(load, 600);
    return () => clearTimeout(t);
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSkills(skills);
    if (!companyId || !title.trim() || !description.trim() || parsed.length === 0) {
      setError('Fill in all fields and at least one skill.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/api/v1/jobs', {
        method: 'POST',
        body: JSON.stringify({
          companyId,
          title: title.trim(),
          description: description.trim(),
          requiredSkills: parsed,
          topCandidateLimit: topLimit ? Number(topLimit) : undefined,
        }),
      });
      setTitle('');
      setDescription('');
      setSkills('');
      setTopLimit('');
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateLimit = async (jobId: string) => {
    if (!editLimitValue) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/api/v1/jobs/${jobId}`, {
        method: 'PATCH',
        body: JSON.stringify({ topCandidateLimit: Number(editLimitValue) }),
      });
      setEditLimitId(null);
      setEditLimitValue('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this opening?')) return;
    setError(null);
    try {
      await apiFetch(`/api/v1/jobs/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  const companyMap = new Map(companies.map((c) => [c.id, c.name]));
  const filteredJobs = filterCompany
    ? jobs.filter((j) => j.companyId === filterCompany)
    : jobs;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardHeader
          title="Openings"
          description="Manage your open positions and track candidate pipelines."
        />
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : '+ Post Opening'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-[var(--danger)] bg-[var(--danger-light)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      {/* Create Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="card p-6 animate-fade-in">
          <h2 className="text-base font-semibold text-[var(--ink)] mb-4">Post a New Opening</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                Client Company
              </label>
              <select value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
                <option value="">Select client</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                Role Title
              </label>
              <input
                type="text"
                placeholder="e.g. Senior Frontend Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                Description
              </label>
              <textarea
                placeholder="Describe the role, responsibilities, and requirements..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                Must-Have Skills
              </label>
              <input
                type="text"
                placeholder="React, TypeScript, Node.js"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
              <p className="mt-1 text-xs text-[var(--ink-tertiary)]">Comma-separated</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                Shortlist Size
              </label>
              <input
                type="number"
                placeholder="e.g. 10 (optional)"
                value={topLimit}
                onChange={(e) => setTopLimit(e.target.value)}
                min={1}
              />
              <p className="mt-1 text-xs text-[var(--ink-tertiary)]">How many top candidates to surface</p>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Publishing...' : 'Post Opening'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filter */}
      {companies.length > 1 && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-[var(--ink-secondary)]">Filter:</span>
          <select
            className="!w-auto"
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
          >
            <option value="">All Clients</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Jobs List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-28 animate-pulse" />
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card empty-state py-16">
          <svg width="40" height="40" className="text-[var(--ink-tertiary)] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <p className="text-base font-medium text-[var(--ink)]">No openings yet</p>
          <p className="text-sm text-[var(--ink-tertiary)] mt-1">
            {companies.length === 0
              ? 'Add a client company first, then post your opening.'
              : 'Post your first opening to start screening candidates.'}
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4">
            + Post Opening
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <div key={job.id} className="card p-5 hover:border-[var(--accent)] transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[var(--ink)]">{job.title}</h3>
                    <span className="badge badge-neutral">
                      {companyMap.get(job.companyId) ?? 'Unknown'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--ink-secondary)] line-clamp-2">
                    {job.description}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {(job.requiredSkills ?? []).map((skill) => (
                      <span key={skill} className="badge badge-primary">{skill}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-4">
                  {editLimitId === job.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        className="!w-20"
                        value={editLimitValue}
                        onChange={(e) => setEditLimitValue(e.target.value)}
                        min={1}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUpdateLimit(job.id);
                          if (e.key === 'Escape') setEditLimitId(null);
                        }}
                      />
                      <button
                        onClick={() => handleUpdateLimit(job.id)}
                        className="btn btn-primary btn-sm"
                        disabled={submitting}
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditLimitId(job.id);
                        setEditLimitValue(String(job.topCandidateLimit ?? ''));
                      }}
                      className="badge badge-success cursor-pointer hover:opacity-80"
                    >
                      Top {job.topCandidateLimit ?? '∞'}
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(job.id)}
                    className="btn btn-ghost btn-sm text-[var(--danger)]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
