'use client';

import { useEffect, useMemo, useState } from 'react';

import { AuthPanel } from '@/components/auth-panel';

type Company = {
  id: string;
  name: string;
};

type Job = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  topCandidateLimit?: number | null;
};

type CandidateInput = {
  name: string;
  email: string;
};

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

const parseSkills = (raw: string) =>
  raw
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);

const parseCandidates = (raw: string): CandidateInput[] => {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, email] = line.split(',').map((value) => value.trim());
      return { name, email };
    })
    .filter((candidate) => candidate.name && candidate.email);
};

export const Step4Dashboard = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedJob, setSelectedJob] = useState<string>('');

  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobSkills, setJobSkills] = useState('');
  const [jobTopLimit, setJobTopLimit] = useState('');

  const [resumeCandidates, setResumeCandidates] = useState('');
  const [resumeFiles, setResumeFiles] = useState<FileList | null>(null);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<string>('Check API session to load data.');
  const [isLoading, setIsLoading] = useState(false);

  const candidateList = useMemo(() => parseCandidates(resumeCandidates), [resumeCandidates]);

  const fetchApi = async (path: string, init?: RequestInit) => {
    const response = await fetch(`${apiBase}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'content-type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message ?? 'Request failed');
    }

    return response.json();
  };

  const refreshCompanies = async () => {
    const data = await fetchApi('/api/v1/companies');
    setCompanies(data.companies);
    if (!selectedCompany && data.companies.length > 0) {
      setSelectedCompany(data.companies[0].id);
    }
  };

  const refreshJobs = async (companyId?: string) => {
    const query = companyId ? `?companyId=${companyId}` : '';
    const data = await fetchApi(`/api/v1/jobs${query}`);
    setJobs(data.jobs);
    if (!selectedJob && data.jobs.length > 0) {
      setSelectedJob(data.jobs[0].id);
    }
  };

  const handleApiCheck = async () => {
    try {
      setApiStatus('Checking API session...');
      await fetchApi('/api/v1/auth/me');
      await refreshCompanies();
      await refreshJobs(selectedCompany || undefined);
      setApiStatus('API session active. Data loaded.');
    } catch (error) {
      setApiStatus(error instanceof Error ? error.message : 'API session check failed');
    }
  };

  useEffect(() => {
    if (selectedCompany) {
      refreshJobs(selectedCompany).catch(() => undefined);
    }
  }, [selectedCompany]);

  const handleCreateCompany = async () => {
    if (!companyName.trim()) {
      setStatusMessage('Enter a company name.');
      return;
    }

    setIsLoading(true);
    try {
      await fetchApi('/api/v1/companies', {
        method: 'POST',
        body: JSON.stringify({ name: companyName }),
      });
      setCompanyName('');
      await refreshCompanies();
      setStatusMessage('Company created.');
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to create company.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateJob = async () => {
    if (!selectedCompany) {
      setStatusMessage('Select a company first.');
      return;
    }

    const skills = parseSkills(jobSkills);
    if (!jobTitle.trim() || !jobDescription.trim() || skills.length === 0) {
      setStatusMessage('Provide title, description, and skills.');
      return;
    }

    const payload = {
      companyId: selectedCompany,
      title: jobTitle,
      description: jobDescription,
      requiredSkills: skills,
      topCandidateLimit: jobTopLimit ? Number(jobTopLimit) : undefined,
    };

    setIsLoading(true);
    try {
      await fetchApi('/api/v1/jobs', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setJobTitle('');
      setJobDescription('');
      setJobSkills('');
      setJobTopLimit('');
      await refreshJobs(selectedCompany);
      setStatusMessage('Job posted.');
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to create job.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateJobLimit = async () => {
    if (!selectedJob) {
      setStatusMessage('Select a job to update.');
      return;
    }

    if (!jobTopLimit) {
      setStatusMessage('Enter a top candidate limit.');
      return;
    }

    setIsLoading(true);
    try {
      await fetchApi(`/api/v1/jobs/${selectedJob}`, {
        method: 'PATCH',
        body: JSON.stringify({ topCandidateLimit: Number(jobTopLimit) }),
      });
      await refreshJobs(selectedCompany || undefined);
      setStatusMessage('Top candidate limit updated.');
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Failed to update limit.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadResumes = async () => {
    if (!selectedJob) {
      setStatusMessage('Select a job for resume upload.');
      return;
    }

    if (!resumeFiles || resumeFiles.length === 0) {
      setStatusMessage('Choose at least one resume file.');
      return;
    }

    if (candidateList.length !== resumeFiles.length) {
      setStatusMessage('Candidates count must match number of files.');
      return;
    }

    const formData = new FormData();
    formData.append('jobId', selectedJob);
    formData.append('candidates', JSON.stringify(candidateList));
    Array.from(resumeFiles).forEach((file) => {
      formData.append('files', file);
    });

    setIsLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/v1/resumes/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.message ?? 'Upload failed');
      }

      setResumeCandidates('');
      setResumeFiles(null);
      setStatusMessage('Resumes uploaded. Parsing queued.');
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Resume upload failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-10">
      <section className="card-surface rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-2xl">Recruiter Command Center</h2>
            <p className="mt-2 text-sm text-[var(--muted-ink)]">
              Manage companies, jobs, and resume uploads in one place. Keep the API session synced before
              running actions.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--stroke)] bg-white/70 px-4 py-3 text-xs text-[var(--muted-ink)]">
            {apiStatus}
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <AuthPanel />
          <div className="flex flex-col gap-4">
            <button
              className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--paper)]"
              onClick={handleApiCheck}
              type="button"
            >
              Check API Session
            </button>
            <p className="text-xs text-[var(--muted-ink)]">
              The API session cookie must be created first using the auth panel.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface rounded-3xl p-6">
          <h3 className="text-xl">Company Management</h3>
          <p className="mt-2 text-sm text-[var(--muted-ink)]">Create and select companies for job posts.</p>
          <div className="mt-4 flex flex-col gap-3">
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Company name"
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
            />
            <button
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
              onClick={handleCreateCompany}
              type="button"
              disabled={isLoading}
            >
              Add Company
            </button>
            <select
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              value={selectedCompany}
              onChange={(event) => setSelectedCompany(event.target.value)}
            >
              <option value="">Select a company</option>
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card-surface rounded-3xl p-6">
          <h3 className="text-xl">Top Candidate Limit</h3>
          <p className="mt-2 text-sm text-[var(--muted-ink)]">
            Set the number of top resumes to shortlist per job.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <select
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              value={selectedJob}
              onChange={(event) => setSelectedJob(event.target.value)}
            >
              <option value="">Select a job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Top candidates (e.g. 10)"
              value={jobTopLimit}
              onChange={(event) => setJobTopLimit(event.target.value)}
            />
            <button
              className="rounded-full bg-[var(--sea)] px-4 py-2 text-sm font-semibold text-white"
              onClick={handleUpdateJobLimit}
              type="button"
              disabled={isLoading}
            >
              Update Limit
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface rounded-3xl p-6">
          <h3 className="text-xl">Create Job Posting</h3>
          <div className="mt-4 flex flex-col gap-3">
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Job title"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
            />
            <textarea
              className="min-h-[120px] rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Job description"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
            />
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Required skills (comma separated)"
              value={jobSkills}
              onChange={(event) => setJobSkills(event.target.value)}
            />
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Top candidates (optional)"
              value={jobTopLimit}
              onChange={(event) => setJobTopLimit(event.target.value)}
            />
            <button
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
              onClick={handleCreateJob}
              type="button"
              disabled={isLoading}
            >
              Publish Job
            </button>
          </div>
        </div>

        <div className="card-surface rounded-3xl p-6">
          <h3 className="text-xl">Upload Resumes (Multiple)</h3>
          <p className="mt-2 text-sm text-[var(--muted-ink)]">
            Add candidates as "Name,Email" lines. The order must match the file list.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <select
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              value={selectedJob}
              onChange={(event) => setSelectedJob(event.target.value)}
            >
              <option value="">Select a job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
            <textarea
              className="min-h-[120px] rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              placeholder="Asha Rao, asha.rao@example.com\nDev Patel, dev.patel@example.com"
              value={resumeCandidates}
              onChange={(event) => setResumeCandidates(event.target.value)}
            />
            <input
              className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-2 text-sm"
              type="file"
              multiple
              accept=".pdf,.docx"
              onChange={(event) => setResumeFiles(event.target.files)}
            />
            <div className="flex items-center justify-between text-xs text-[var(--muted-ink)]">
              <span>{candidateList.length} candidates parsed</span>
              <span>{resumeFiles ? resumeFiles.length : 0} files selected</span>
            </div>
            <button
              className="rounded-full bg-[var(--accent-deep)] px-4 py-2 text-sm font-semibold text-white"
              onClick={handleUploadResumes}
              type="button"
              disabled={isLoading}
            >
              Upload Resumes
            </button>
          </div>
        </div>
      </section>

      {statusMessage ? (
        <div className="rounded-2xl border border-[var(--stroke)] bg-white/80 px-4 py-3 text-sm text-[var(--muted-ink)]">
          {statusMessage}
        </div>
      ) : null}
    </div>
  );
};
