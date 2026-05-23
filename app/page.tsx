import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-16">
      <div className="space-y-6">
        <span className="inline-flex rounded-full bg-slate-900 px-3 py-1 text-sm font-medium text-white">
          Milestone 0
        </span>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            StorePilot frontend scaffold
          </h1>
          <p className="max-w-2xl text-base text-slate-600">
            Minimal Next.js, TypeScript, and Tailwind setup with the core route
            structure already in place.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/login"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Login
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
