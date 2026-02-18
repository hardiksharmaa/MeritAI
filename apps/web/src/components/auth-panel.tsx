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
      <div className="flex flex-col gap-3">
        <p className="text-sm">You are not signed in.</p>
        <div className="flex gap-2">
          <button
            className="rounded-md bg-black px-3 py-2 text-sm text-white"
            onClick={() => signIn('google')}
            type="button"
          >
            Sign in with Google
          </button>
          <button
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
            onClick={() => signIn('github')}
            type="button"
          >
            Sign in with GitHub
          </button>
          <button
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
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
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4">
      <p className="text-sm font-medium">Signed in as {session.user.email}</p>
      <p className="text-sm text-zinc-600">Role: {session.user.role}</p>

      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-md bg-black px-3 py-2 text-sm text-white"
          onClick={syncSession}
          type="button"
        >
          Create API Session Cookie
        </button>
        <button
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          onClick={testApi}
          type="button"
        >
          Test Protected API
        </button>
        <button
          className="rounded-md border border-zinc-300 px-3 py-2 text-sm"
          onClick={async () => {
            await clearSession();
            await signOut({ callbackUrl: '/' });
          }}
          type="button"
        >
          Sign out
        </button>
      </div>

      {syncMessage ? <p className="text-sm text-zinc-700">{syncMessage}</p> : null}
      {apiMessage ? <p className="text-sm text-zinc-700">{apiMessage}</p> : null}
    </div>
  );
};
