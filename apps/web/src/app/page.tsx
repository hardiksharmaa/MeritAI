import { AuthPanel } from "@/components/auth-panel";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-12">
      <main className="flex w-full max-w-2xl flex-col gap-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">MeritAI — Step 2 Auth</h1>
          <p className="text-sm text-zinc-600">
            OAuth login via NextAuth, internal JWT cookie session for API, and role-aware middleware.
          </p>
        </header>

        <AuthPanel />
      </main>
    </div>
  );
}
