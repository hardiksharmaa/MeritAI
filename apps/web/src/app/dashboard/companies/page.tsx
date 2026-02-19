'use client';

import { useEffect, useState, useCallback } from 'react';
import { DashboardHeader } from '@/components/dashboard-header';
import { apiFetch } from '@/lib/api';
import type { Company } from '@/lib/types';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ companies: Company[] }>('/api/v1/companies');
      setCompanies(res.companies);
    } catch {
      // API session not ready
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
    if (!name.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/api/v1/companies', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim() }),
      });
      setName('');
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create company');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/api/v1/companies/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editName.trim() }),
      });
      setEditId(null);
      setEditName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update company');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this client? All associated openings will also be removed.')) return;
    setError(null);
    try {
      await apiFetch(`/api/v1/companies/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete company');
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <DashboardHeader
          title="Clients"
          description="Manage the companies you're recruiting for."
        />
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? 'Cancel' : '+ Add Client'}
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
          <h2 className="text-base font-semibold text-[var(--ink)] mb-4">New Client Company</h2>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Client company name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1"
              autoFocus
            />
            <button type="submit" disabled={submitting || !name.trim()} className="btn btn-primary">
              {submitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-16 animate-pulse" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <div className="card empty-state py-16">
          <svg width="40" height="40" className="text-[var(--ink-tertiary)] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <p className="text-base font-medium text-[var(--ink)]">No clients yet</p>
          <p className="text-sm text-[var(--ink-tertiary)] mt-1">
            Add the company you're hiring for to get started.
          </p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary mt-4">
            + Add Client
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {companies.map((company) => (
            <div
              key={company.id}
              className="card flex items-center justify-between px-5 py-4 hover:border-[var(--accent)] transition-colors"
            >
              {editId === company.id ? (
                <div className="flex flex-1 items-center gap-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleUpdate(company.id);
                      if (e.key === 'Escape') setEditId(null);
                    }}
                  />
                  <button
                    onClick={() => handleUpdate(company.id)}
                    disabled={submitting}
                    className="btn btn-primary btn-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditId(null)}
                    className="btn btn-ghost btn-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)] font-bold text-sm">
                      {company.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--ink)]">{company.name}</p>
                      <p className="text-xs text-[var(--ink-tertiary)]">ID: {company.id.slice(0, 8)}...</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditId(company.id);
                        setEditName(company.name);
                      }}
                      className="btn btn-ghost btn-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(company.id)}
                      className="btn btn-ghost btn-sm text-[var(--danger)] hover:bg-[var(--danger-light)]"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
