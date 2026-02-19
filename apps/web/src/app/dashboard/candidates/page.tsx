'use client';

import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { DashboardHeader } from '@/components/dashboard-header';
import { apiFetch, apiUpload } from '@/lib/api';
import type { Company, Job, Candidate } from '@/lib/types';

export default function CandidatesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);

  // Upload form state
  const [selectedJob, setSelectedJob] = useState('');
  const [candidateText, setCandidateText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter
  const [filterJob, setFilterJob] = useState('');

  const parsedCandidates = useMemo(() => {
    return candidateText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, email] = line.split(',').map((v) => v.trim());
        return { name: name || '', email: email || '' };
      })
      .filter((c) => c.name && c.email);
  }, [candidateText]);

  const load = useCallback(async () => {
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        apiFetch<{ companies: Company[] }>('/api/v1/companies'),
        apiFetch<{ jobs: Job[] }>('/api/v1/jobs'),
      ]);
      setCompanies(companiesRes.companies);
      setJobs(jobsRes.jobs);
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === 'application/pdf' ||
             f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    setFiles((prev) => [...prev, ...droppedFiles]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedJob) {
      setError('Select an opening to upload resumes for.');
      return;
    }
    if (files.length === 0) {
      setError('Add at least one resume file.');
      return;
    }
    if (parsedCandidates.length !== files.length) {
      setError(`Candidate count (${parsedCandidates.length}) must match file count (${files.length}).`);
      return;
    }

    const formData = new FormData();
    formData.append('jobId', selectedJob);
    formData.append('candidates', JSON.stringify(parsedCandidates));
    files.forEach((file) => formData.append('files', file));

    setSubmitting(true);
    try {
      const result = await apiUpload<{ candidates: Candidate[] }>('/api/v1/resumes/upload', formData);
      setCandidates((prev) => [...result.candidates, ...prev]);
      setSuccess(`${result.candidates.length} resume(s) uploaded successfully!`);
      setFiles([]);
      setCandidateText('');
      setShowUpload(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  const companyMap = new Map(companies.map((c) => [c.id, c.name]));
  const jobMap = new Map(jobs.map((j) => [j.id, j]));

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DashboardHeader
          title="Talent Pool"
          description="Upload resumes and let AI screen your candidates."
        />
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="btn btn-primary"
        >
          {showUpload ? 'Cancel' : '+ Upload Resumes'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-[var(--danger)] bg-[var(--danger-light)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium underline">dismiss</button>
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-[var(--success)] bg-[var(--success-light)] px-4 py-3 text-sm text-[var(--success)]">
          {success}
          <button onClick={() => setSuccess(null)} className="ml-2 font-medium underline">dismiss</button>
        </div>
      )}

      {/* Upload Section */}
      {showUpload && (
        <form onSubmit={handleUpload} className="card p-6 animate-fade-in">
          <h2 className="text-base font-semibold text-[var(--ink)] mb-4">Upload Resumes for Screening</h2>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Left: Job selection + candidates */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                  Opening
                </label>
                <select value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)}>
                  <option value="">Select an opening</option>
                  {jobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {job.title} — {companyMap.get(job.companyId) ?? 'Unknown'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                  Applicant Details
                </label>
                <textarea
                  placeholder={"Asha Rao, asha.rao@example.com\nDev Patel, dev.patel@example.com"}
                  value={candidateText}
                  onChange={(e) => setCandidateText(e.target.value)}
                  rows={6}
                />
                <p className="mt-1 text-xs text-[var(--ink-tertiary)]">
                  One per line: Name, Email. Order must match the file list.
                  <span className="ml-2 font-medium">
                    {parsedCandidates.length} parsed
                  </span>
                </p>
              </div>
            </div>

            {/* Right: File drop zone */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5">
                  Resume Files
                </label>
                <div
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--border)] bg-[var(--bg-secondary)] p-8 transition-colors hover:border-[var(--accent)] cursor-pointer"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <svg className="h-8 w-8 text-[var(--ink-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                    Drop files here or <span className="text-[var(--accent)] font-medium">browse</span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-tertiary)]">PDF or DOCX, max 5MB each</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </div>

              {/* File list */}
              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map((file, i) => (
                    <div
                      key={`${file.name}-${i}`}
                      className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm">📄</span>
                        <span className="truncate text-sm text-[var(--ink)]">{file.name}</span>
                        <span className="text-xs text-[var(--ink-tertiary)]">
                          {(file.size / 1024).toFixed(0)}KB
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-[var(--ink-tertiary)] hover:text-[var(--danger)] transition-colors ml-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <p className="text-xs text-[var(--ink-tertiary)]">{files.length} file(s) selected</p>
                </div>
              )}
            </div>
          </div>

          {/* Validation */}
          {files.length > 0 && parsedCandidates.length > 0 && parsedCandidates.length !== files.length && (
            <div className="mt-4 rounded-lg border border-[var(--warning)] bg-[var(--warning-light)] px-4 py-2 text-sm text-[var(--warning)]">
              ⚠️ {parsedCandidates.length} candidates ≠ {files.length} files. They must match 1:1.
            </div>
          )}

          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting || files.length === 0 || parsedCandidates.length !== files.length}
              className="btn btn-primary"
            >
              {submitting ? 'Uploading...' : `Upload ${files.length} Resume(s)`}
            </button>
            <button type="button" onClick={() => setShowUpload(false)} className="btn btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Candidates List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-20 animate-pulse" />
          ))}
        </div>
      ) : candidates.length === 0 && !showUpload ? (
        <div className="card empty-state py-16">
          <svg width="40" height="40" className="text-[var(--ink-tertiary)] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p className="text-base font-medium text-[var(--ink)]">Talent pool is empty</p>
          <p className="text-sm text-[var(--ink-tertiary)] mt-1 max-w-sm">
            {jobs.length === 0
              ? 'Post an opening first, then upload resumes received for it.'
              : 'Upload the resumes you\u2019ve received. AI will parse, score, and rank each one against your opening.'}
          </p>
          <button onClick={() => setShowUpload(true)} className="btn btn-primary mt-4">
            + Upload Resumes
          </button>
        </div>
      ) : candidates.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Screened Candidates ({candidates.length})
            </h2>
          </div>
          <div className="space-y-2">
            {candidates.map((c) => {
              const job = jobMap.get(c.jobId);
              return (
                <div
                  key={c.id}
                  className="card flex items-center justify-between px-5 py-4 hover:border-[var(--accent)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-light)] text-[var(--accent)] text-sm font-bold">
                      {c.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--ink)]">{c.name}</p>
                      <p className="text-xs text-[var(--ink-tertiary)]">{c.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {job && <span className="badge badge-neutral">{job.title}</span>}
                    <a
                      href={c.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      View Resume ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
