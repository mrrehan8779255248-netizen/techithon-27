import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  title?: string;
  description?: string;
  rows?: number;
  className?: string;
}

/**
 * Reusable accessible loading state with structured skeleton placeholders.
 */
export function LoadingState({
  title = "Loading data...",
  description = "Fetching the latest TECHITHON'27 records.",
  rows = 3,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "minimal-card rounded-lg p-6 sm:p-8 space-y-5 bg-[#FFFFFF]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div className="space-y-1.5">
          <p className="font-heading text-sm font-semibold text-[#172554]">
            {title}
          </p>
          <p className="text-xs text-[#64748B]">{description}</p>
        </div>
        <span className="inline-block size-2 rounded-full bg-[#172554] animate-pulse" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="grid grid-cols-12 gap-3 items-center">
            <Skeleton className="col-span-3 h-4 bg-[#E5E7EB]" />
            <Skeleton className="col-span-6 h-4 bg-[#F1F5F9]" />
            <Skeleton className="col-span-3 h-4 bg-[#E5E7EB]" />
          </div>
        ))}
      </div>
    </div>
  );
}
