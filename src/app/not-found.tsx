import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="tech-grid-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass-panel max-w-md rounded-2xl p-8 space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
          404 // Route Not Found
        </p>
        <h1 className="font-heading text-3xl font-bold text-white">
          Sector Not Found
        </h1>
        <p className="text-sm text-slate-400">
          The page you requested does not exist on the TECHITHON&apos;27 portal.
        </p>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 text-xs font-semibold text-white"
        >
          <ArrowLeft className="size-3.5" />
          Return to TECHITHON&apos;27 Home
        </Link>
      </div>
    </main>
  );
}
