import { AuthPanel } from "@/components/auth-panel";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute -top-24 left-16 h-64 w-64 rounded-full bg-[var(--accent)] opacity-20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute bottom-0 right-12 h-72 w-72 rounded-full bg-[var(--sea)] opacity-20 blur-3xl animate-float-slow" />

      <main className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-10 px-6 py-16 lg:flex-row lg:items-center">
        <section className="flex flex-1 flex-col gap-6 animate-fade-up">
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted-ink)]">
            <span className="chip rounded-full px-4 py-1">ATS 2.0</span>
            <span className="chip rounded-full px-4 py-1">AI Recruitment</span>
            <span className="chip rounded-full px-4 py-1">Step 2 Auth</span>
          </div>

          <h1 className="text-4xl leading-tight sm:text-5xl lg:text-6xl">
            MeritAI builds recruiting that feels fast, fair, and explainable.
          </h1>

          <p className="max-w-xl text-base leading-7 text-[var(--muted-ink)]">
            You are looking at the authentication gateway. OAuth sign-in feeds an internal JWT session that
            your API trusts. It is role-aware by default, ready for admin, recruiter, and tech workflows.
          </p>

          <div className="flex flex-wrap gap-4 text-sm text-[var(--muted-ink)]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              Secure OAuth login
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--sea)]" />
              HTTP-only JWT cookies
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--accent-deep)]" />
              Role-based API guards
            </div>
          </div>
        </section>

        <section className="flex w-full max-w-xl flex-1 flex-col gap-6 animate-fade-up">
          <div className="card-surface rounded-3xl p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl">Authenticate to continue</h2>
            <p className="mt-2 text-sm text-[var(--muted-ink)]">
              Connect a provider, mint the API session cookie, then test protected endpoints in one flow.
            </p>
            <div className="mt-6">
              <AuthPanel />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
