"use client";

import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

interface GoogleSignInButtonProps {
  nextPath?: string;
  label?: string;
  className?: string;
}

export function GoogleSignInButton({
  nextPath = "/dashboard",
  label = "Continue with Google",
  className,
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const safeNext =
    nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/dashboard";
  const oauthHref = `/api/auth/google?next=${encodeURIComponent(safeNext)}`;

  return (
    <div className="space-y-3">
      <a
        href={oauthHref}
        onClick={() => setLoading(true)}
        className={`inline-flex h-11 w-full items-center justify-center rounded-md bg-gradient-to-r from-[#172554] via-[#1E3A8A] to-[#2563EB] text-sm text-[#FFFFFF] font-semibold shadow-sm hover:opacity-95 transition ${className ?? ""}`}
      >
        {loading ? (
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg className="mr-2.5 size-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
            />
          </svg>
        )}
        {loading ? "Redirecting to Google..." : label}
      </a>

      <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
        <ShieldCheck className="size-3.5 text-[#2563EB]" aria-hidden="true" />
        <span>OAuth 2.0 Authorization Code Flow + PKCE</span>
      </div>
    </div>
  );
}
