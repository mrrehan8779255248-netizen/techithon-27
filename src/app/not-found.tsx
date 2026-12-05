import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="minimal-grid-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="minimal-card max-w-md rounded-lg bg-[#FFFFFF] p-8 space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-[#64748B]">
          404 · Route Not Found
        </p>
        <h1 className="font-heading text-3xl font-bold text-[#172554]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#64748B]">
          The page you requested does not exist on the TECHITHON&apos;27 portal.
        </p>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#172554] px-5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#172554]/90 transition"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Return to TECHITHON&apos;27 Home
        </Link>
      </div>
    </main>
  );
}
