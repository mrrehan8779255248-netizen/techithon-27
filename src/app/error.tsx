"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="minimal-grid-bg flex min-h-screen flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <ErrorState
          title="Something went wrong"
          description={error.message || "An unexpected error occurred while rendering this page."}
          onRetry={reset}
          retryLabel="Try Again"
          homeHref="/"
        />
      </div>
    </main>
  );
}
