"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="tech-grid-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="glass-panel max-w-md rounded-2xl p-8 space-y-5">
        <div className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/40">
          <AlertTriangle className="size-6" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-white">
          Something went wrong
        </h1>
        <p className="text-sm text-slate-400">
          {error.message || "An unexpected error occurred while rendering this page."}
        </p>
        <div className="flex justify-center gap-3">
          <Button
            type="button"
            onClick={reset}
            className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white cursor-pointer"
          >
            <RefreshCw className="mr-2 size-4" />
            Try Again
          </Button>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-lg border border-white/15 px-4 text-xs font-medium text-slate-200 hover:bg-white/5"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
