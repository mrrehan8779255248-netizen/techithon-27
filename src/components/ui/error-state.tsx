"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  homeHref?: string;
  className?: string;
}

/**
 * Reusable accessible error state panel with optional retry and home link.
 */
export function ErrorState({
  title = "Unable to load this view",
  description = "An unexpected error occurred while processing your request. Please retry or return to the homepage.",
  onRetry,
  retryLabel = "Try again",
  homeHref = "/",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "minimal-card rounded-lg border-[#FCA5A5] bg-[#FFFFFF] p-6 sm:p-8 space-y-5",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]">
          <AlertCircle className="size-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="font-heading text-lg font-semibold text-[#172554]">
            {title}
          </h3>
          <p className="text-sm leading-relaxed text-[#64748B]">{description}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onRetry ? (
          <Button
            type="button"
            onClick={onRetry}
            className="gap-2 bg-[#172554] text-[#FFFFFF] hover:bg-[#172554]/90"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {retryLabel}
          </Button>
        ) : null}
        <Button
          render={<Link href={homeHref} />}
          variant="outline"
          className="border-[#CBD5E1] text-[#172554] hover:bg-[#F8FAFC]"
        >
          Back to Home
        </Button>
      </div>
    </div>
  );
}
