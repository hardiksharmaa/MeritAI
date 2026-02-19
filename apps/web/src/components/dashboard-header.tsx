'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export function DashboardHeader({ title, description }: { title: string; description?: string }) {
  const { data: session } = useSession();
  const [synced, setSynced] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const syncSession = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/internal/session', {
        method: 'POST',
        credentials: 'include',
      });
      if (res.ok) {
        setSynced(true);
      }
    } catch {
      // ignore
    } finally {
      setSyncing(false);
    }
  };

  // Auto-sync when session is available
  useEffect(() => {
    if (session?.user && !synced) {
      syncSession();
    }
  }, [session?.user]);

  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-[var(--ink)]">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        {session?.user && (
          <div className="flex items-center gap-2">
            {synced ? (
              <span className="badge badge-success">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
                API Connected
              </span>
            ) : (
              <button
                onClick={syncSession}
                disabled={syncing}
                className="btn btn-secondary btn-sm"
              >
                {syncing ? 'Connecting...' : 'Connect API'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
