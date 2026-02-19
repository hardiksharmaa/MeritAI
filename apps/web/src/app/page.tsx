import Link from "next/link";

const painPoints = [
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    problem: "Drowning in resumes?",
    solution: "Bulk upload hundreds of resumes at once. Our AI parses skills, experience, and education from every PDF and DOCX automatically.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    problem: "Missing great candidates?",
    solution: "AI goes beyond keyword matching. Semantic analysis understands context — a 'React developer' also matches 'frontend engineer with React experience'.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
    problem: "Worried about bias?",
    solution: "Built-in fairness checks flag potential bias factors. Candidates are ranked purely on skills and experience, not demographics.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    problem: "Slow time-to-hire?",
    solution: "Get a ranked shortlist in minutes, not days. Your top-N candidates are ready for outreach while competitors are still reading resumes.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    problem: "No pipeline visibility?",
    solution: "Track every opening, every candidate, every stage. Know exactly which roles need attention and where your pipeline stands.",
  },
  {
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    problem: "Inconsistent screening?",
    solution: "Every candidate gets the same objective evaluation. Skill matching, experience scoring, and semantic fit — standardized across your entire pipeline.",
  },
];

const steps = [
  { num: "01", title: "Post Your Opening", desc: "Define the role, must-have skills, and how many top candidates you want shortlisted." },
  { num: "02", title: "Upload Resumes", desc: "Drag and drop all received applications — PDFs and DOCX files. We handle the parsing." },
  { num: "03", title: "AI Screens Everyone", desc: "Every resume is parsed, scored on skills and experience, and ranked against your requirements." },
  { num: "04", title: "Review Your Shortlist", desc: "Get a ranked list of your best-fit candidates. Spend your time interviewing, not screening." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white font-bold text-sm">
              M
            </div>
            <span className="text-lg font-bold text-[var(--ink)]">MeritAI</span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#problems" className="text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] transition">Why MeritAI</a>
            <a href="#how-it-works" className="text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] transition">How It Works</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/signin" className="btn btn-ghost">
              Sign In
            </Link>
            <Link href="/signin" className="btn btn-primary">
              Start Hiring
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-[var(--accent)] opacity-[0.07] blur-[120px]" />

        <div className="mx-auto max-w-7xl px-6 pb-24 pt-20 sm:pt-32">
          <div className="mx-auto max-w-3xl text-center animate-fade-in">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-sm text-[var(--ink-secondary)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[var(--success)]" />
              Built for Recruiters
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-6xl" style={{ lineHeight: 1.1 }}>
              Stop Screening Resumes{" "}
              <br className="hidden sm:block" />
              Manually.
            </h1>
            <p className="mt-6 text-lg leading-8 text-[var(--ink-secondary)] max-w-2xl mx-auto">
              You get 500 applications per role. You skim each for 6 seconds. You miss great people.
              <br className="hidden sm:block" />
              <strong className="text-[var(--ink)]">MeritAI reads every resume, scores every candidate, and gives you a ranked shortlist in minutes.</strong>
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link href="/signin" className="btn btn-primary btn-lg">
                Start Screening Smarter
              </Link>
              <a href="#how-it-works" className="btn btn-secondary btn-lg">
                See How It Works
              </a>
            </div>
          </div>

          {/* Recruiter Stats */}
          <div className="mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {[
              { label: "Avg. resumes per role", value: "500+" },
              { label: "Time per manual screen", value: "6 sec" },
              { label: "Screening time saved", value: "90%" },
              { label: "Better candidate quality", value: "3x" },
            ].map((stat) => (
              <div key={stat.label} className="card px-6 py-5 text-center">
                <div className="text-3xl font-bold text-[var(--accent)]">{stat.value}</div>
                <div className="mt-1 text-sm text-[var(--ink-secondary)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pain Points */}
      <section id="problems" className="border-t border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-[var(--ink)] sm:text-4xl">
              Sound familiar?
            </h2>
            <p className="mt-4 text-[var(--ink-secondary)]">
              Every recruiter faces these problems. MeritAI solves each one.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {painPoints.map((p) => (
              <div key={p.problem} className="card p-6 hover:border-[var(--border-hover)] transition-colors">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-light)] text-[var(--accent)]">
                  {p.icon}
                </div>
                <h3 className="text-base font-semibold text-[var(--ink)]">{p.problem}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">{p.solution}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-[var(--ink)] sm:text-4xl">Your new screening workflow</h2>
            <p className="mt-4 text-[var(--ink-secondary)]">Four steps. Minutes instead of days.</p>
          </div>
          <div className="mx-auto mt-16 grid max-w-4xl gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.num} className="relative animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="text-5xl font-bold text-[var(--accent)] opacity-20">{s.num}</div>
                <h3 className="mt-2 text-base font-semibold text-[var(--ink)]">{s.title}</h3>
                <p className="mt-2 text-sm text-[var(--ink-secondary)]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-7xl px-6 py-24 text-center">
          <h2 className="text-3xl font-bold text-[var(--ink)] sm:text-4xl">Ready to stop guessing?</h2>
          <p className="mt-4 text-[var(--ink-secondary)] max-w-xl mx-auto">
            Your next great hire is buried in that stack of resumes.
            Let AI find them while you focus on building relationships.
          </p>
          <div className="mt-8">
            <Link href="/signin" className="btn btn-primary btn-lg">
              Start Screening Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-[var(--accent)] text-white font-bold text-xs">
              M
            </div>
            <span className="text-sm font-semibold text-[var(--ink)]">MeritAI</span>
          </div>
          <p className="text-sm text-[var(--ink-tertiary)]">&copy; 2026 MeritAI. Hire on merit, not bias.</p>
        </div>
      </footer>
    </div>
  );
}
