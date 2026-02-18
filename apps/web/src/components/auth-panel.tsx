'use client';

import { signIn, signOut, useSession } from 'next-auth/react';
import { useState } from 'react';

export const AuthPanel = () => {
  const { data: session, status } = useSession();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [apiMessage, setApiMessage] = useState<string | null>(null);

  const syncSession = async () => {
    setSyncMessage('Syncing API session...');
    const response = await fetch('/api/internal/session', {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setSyncMessage(body.message ?? 'Failed to sync API session');
      return;
    }

    setSyncMessage('API session cookie created');
  };

  const clearSession = async () => {
    await fetch('/api/internal/session', {
      method: 'DELETE',
      credentials: 'include',
    });
  };

  const testApi = async () => {
    setApiMessage('Checking protected API...');

    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
    const response = await fetch(`${apiBase}/api/v1/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      setApiMessage(body.message ?? 'Unauthorized');
      return;
    }

    setApiMessage(`Authorized as ${body.user?.email ?? 'unknown user'} (${body.user?.role ?? 'unknown'})`);
  };

  if (status === 'loading') {
    return <p className="text-sm">Loading auth state...</p>;
  }

  if (!session?.user) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-[var(--muted-ink)]">You are not signed in.</p>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]"
            onClick={() => signIn('google')}
            type="button"
          >
            Sign in with Google
          </button>
          <button
            className="rounded-full border border-white/20 bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] shadow-sm transition hover:border-white/60 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => signIn('github')}
            type="button"
          >
            Sign in with GitHub
          </button>
          <button
            className="rounded-full border border-white/30 bg-transparent px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() =>
              signIn('credentials', {
                email: 'recruiter@local.dev',
                redirect: false,
              })
            }
            type="button"
          >
            Dev Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="rounded-2xl border border-[var(--stroke)] bg-white/80 p-4">
        <p className="text-sm font-semibold">Signed in as</p>
        <p className="text-sm text-[var(--muted-ink)]">{session.user.email}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--muted-ink)]">
          Role: {session.user.role}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:translate-y-[-1px]"
          onClick={syncSession}
          type="button"
        >
          Create API Session Cookie
        </button>
        <button
          className="rounded-full border border-white/20 bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] shadow-sm transition hover:border-[var(--accent-deep)] disabled:cursor-not-allowed disabled:opacity-60"
          onClick={testApi}
          type="button"
        >
          Test Protected API
        </button>
        <button
          className="rounded-full border border-[var(--stroke)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
          onClick={async () => {
            await clearSession();
            await signOut({ callbackUrl: '/' });
          }}
          type="button"
        >
          Sign out
        </button>
      </div>

      {syncMessage ? <p className="text-sm text-[var(--muted-ink)]">{syncMessage}</p> : null}
      {apiMessage ? <p className="text-sm text-[var(--muted-ink)]">{apiMessage}</p> : null}
    </div>
  );
};
