import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserContext } from "@/lib/auth/session";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { LoadingState } from "@/components/ui/loading-state";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Cpu, Lock, Sparkles, Trophy } from "lucide-react";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next?.startsWith("/") ? params.next : "/dashboard";
  const ctx = await getCurrentUserContext();

  if (ctx) {
    redirect(ctx.isAdmin && nextPath === "/admin" ? "/admin" : nextPath);
  }

  return (
    <div className="minimal-card relative w-full max-w-md rounded-lg bg-[#FFFFFF] p-8 shadow-md border-t-4 border-t-[#2563EB]">
      <div className="mb-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/logos/atharva-crest.png"
            alt="Atharva University Logo"
            width={28}
            height={28}
            className="size-7 object-contain"
          />
          <Badge
            variant="outline"
            className="rounded border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[11px]"
          >
            ATHARVA UNIVERSITY · MUMBAI
          </Badge>
        </div>
        <Lock className="size-4 text-[#2563EB]" aria-hidden="true" />
      </div>

      <div className="space-y-2 mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#172554]">
          Sign in to TECHITHON&apos;27
        </h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          Authenticate with Google OAuth 2.0 to register for competitions, claim your unique{" "}
          <code className="rounded bg-[#F8FAFC] px-1 py-0.5 font-mono text-xs text-[#172554] border border-[#E5E7EB]">
            TECH27-XXXXXX
          </code>{" "}
          pass ID, and track your live leaderboard score.
        </p>
      </div>

      {params.error && (
        <div
          role="alert"
          className="mb-6 rounded-md border border-[#FCA5A5] bg-[#FEF2F2] p-3.5 text-xs text-[#B91C1C] leading-relaxed"
        >
          {params.error === "supabase_google_provider_disabled" ? (
            <span>
              Google verified your account, but Supabase Auth Google Provider is still disabled. In{" "}
              <strong>Supabase Dashboard → Authentication → Providers → Google</strong>, toggle it
              ON and enter your Google Client ID &amp; Secret.
            </span>
          ) : (
            <span>
              Authentication could not be completed ({params.error}). Ensure{" "}
              <code>https://techithon-27.vercel.app/</code> (or your local URL) is authorized in
              Google Cloud Console and try again.
            </span>
          )}
        </div>
      )}

      <GoogleSignInButton nextPath={nextPath} />

      <div className="mt-8 space-y-3 border-t border-[#E5E7EB] pt-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          What your account unlocks
        </p>
        <div className="grid gap-2.5 text-xs text-[#475569]">
          <div className="flex items-center gap-2.5">
            <Cpu className="size-4 text-[#2563EB] shrink-0" aria-hidden="true" />
            <span>Individual &amp; team registration with QR pass &amp; PDF export</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="size-4 text-[#0EA5E9] shrink-0" aria-hidden="true" />
            <span>Server-verified tech quizzes, coding traces, and daily challenges</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Trophy className="size-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
            <span>Real-time leaderboard standings across festival events</span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-[11px] text-[#64748B] leading-relaxed">
        By continuing, you agree to our{" "}
        <Link href="/privacy" className="text-[#2563EB] font-medium hover:underline">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/terms" className="text-[#2563EB] font-medium hover:underline">
          Terms &amp; Conditions
        </Link>
        .
      </p>
    </div>
  );
}

export default function LoginPage(props: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <main className="minimal-grid-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#172554] hover:border-[#2563EB] transition"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to Festival Home
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="w-full max-w-md">
            <LoadingState title="Checking authentication session..." rows={4} />
          </div>
        }
      >
        <LoginContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
