'use client';

import { signIn, useSession } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function SignInPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // Redirect to dashboard if already signed in
  useEffect(() => {
    if (session?.user) {
      router.replace('/dashboard');
    }
  }, [session, router]);

  const handleSignIn = async (provider: string, options?: Record<string, unknown>) => {
    setLoading(true);
    try {
      await signIn(provider, { callbackUrl: '/dashboard', ...options });
    } catch {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="h-8 w-8 rounded-lg bg-[var(--accent)] animate-pulse" />
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <p className="text-sm text-[var(--ink-secondary)]">Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[var(--bg-secondary)] items-center justify-center">
        <div className="pointer-events-none absolute -top-32 -left-32 h-[400px] w-[400px] rounded-full bg-[var(--accent)] opacity-[0.08] blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-purple-500 opacity-[0.06] blur-[100px]" />

        <div className="relative z-10 max-w-md px-12 animate-fade-in">
          <Link href="/" className="flex items-center gap-3 mb-12">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-white font-bold text-xl">
              M
            </div>
            <span className="text-2xl font-bold text-[var(--ink)]">MeritAI</span>
          </Link>

          <h2 className="text-3xl font-bold text-[var(--ink)]" style={{ lineHeight: 1.2 }}>
            Hire on merit,<br />not bias.
          </h2>
          <p className="mt-4 text-[var(--ink-secondary)] leading-relaxed">
            AI-powered recruitment that ranks candidates by skills and experience.
            Fair, fast, and transparent.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: "✓", text: "AI-powered resume parsing" },
              { icon: "✓", text: "Semantic skill matching" },
              { icon: "✓", text: "Built-in bias detection" },
              { icon: "✓", text: "Top-N candidate shortlisting" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--success-light)] text-[var(--success)] text-xs font-bold">
                  {item.icon}
                </span>
                <span className="text-sm text-[var(--ink-secondary)]">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Sign In Form */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Mobile logo */}
          <div className="mb-8 text-center lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-white font-bold text-lg">
                M
              </div>
              <span className="text-xl font-bold text-[var(--ink)]">MeritAI</span>
            </Link>
          </div>

          <div className="text-center lg:text-left">
            <h1 className="text-2xl font-bold text-[var(--ink)]">Welcome back</h1>
            <p className="mt-2 text-sm text-[var(--ink-secondary)]">
              Sign in to access your recruitment dashboard
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {/* Google */}
            <button
              onClick={() => handleSignIn('google')}
              disabled={loading}
              className="btn btn-secondary w-full justify-center py-2.5"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            {/* GitHub */}
            <button
              onClick={() => handleSignIn('github')}
              disabled={loading}
              className="btn btn-secondary w-full justify-center py-2.5"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              Continue with GitHub
            </button>

            {/* Divider */}
            <div className="relative py-3">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--border)]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[var(--bg)] px-3 text-xs text-[var(--ink-tertiary)]">or</span>
              </div>
            </div>

            {/* Dev Sign In */}
            <button
              onClick={() => handleSignIn('credentials', { email: 'recruiter@local.dev', redirect: false }).then(() => router.push('/dashboard'))}
              disabled={loading}
              className="btn btn-ghost w-full justify-center py-2.5 border border-[var(--border)]"
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Dev Sign In
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[var(--ink-tertiary)]">
            By signing in, you agree to our terms of service.
          </p>

          <div className="mt-8 text-center">
            <Link href="/" className="text-sm text-[var(--ink-secondary)] hover:text-[var(--accent)] transition">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
