import Link from "next/link";
import { Inbox, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Consistent empty state block used across catalogs, tables, and dashboards.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "minimal-card rounded-lg px-6 py-12 text-center space-y-4 bg-[#FFFFFF]",
        className
      )}
    >
      <div className="mx-auto flex size-11 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F8FAFC] text-[#172554]">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="mx-auto max-w-md space-y-1.5">
        <h3 className="font-heading text-lg font-semibold text-[#172554]">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-[#64748B]">{description}</p>
      </div>
      {actionLabel && (actionHref || onAction) ? (
        <div className="pt-1">
          {actionHref ? (
            <Button
              render={<Link href={actionHref} />}
              className="bg-[#172554] text-[#FFFFFF] hover:bg-[#172554]/90"
            >
              {actionLabel}
            </Button>
          ) : (
            <Button
              type="button"
              onClick={onAction}
              className="bg-[#172554] text-[#FFFFFF] hover:bg-[#172554]/90"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
