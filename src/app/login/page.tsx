import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserContext } from "@/lib/auth/session";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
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
    <div className="glass-panel relative w-full max-w-md rounded-2xl p-8 shadow-2xl shadow-blue-950/50">
      <div className="mb-6 flex items-center justify-between">
        <Badge
          variant="outline"
          className="border-cyan-500/40 bg-cyan-500/10 text-cyan-300 font-mono text-[11px]"
        >
          ATHARVA UNIVERSITY · MUMBAI
        </Badge>
        <Lock className="size-4 text-cyan-400" />
      </div>

      <div className="space-y-2 mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Sign in to{" "}
          <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            TECHITHON&apos;27
          </span>
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Authenticate with your Google account to register for competitions, claim your unique{" "}
          <code className="font-mono text-cyan-300">TECH27-XXXXXX</code> ID, compete in ranked games,
          and access your festival pass.
        </p>
      </div>

      {params.error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200"
        >
          Authentication could not be completed ({params.error}). Ensure Google OAuth 2.0 is
          configured in Supabase Auth and try again.
        </div>
      )}

      <GoogleSignInButton nextPath={nextPath} />

      <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          What your account unlocks
        </p>
        <div className="grid gap-2.5 text-xs text-slate-300">
          <div className="flex items-center gap-2.5">
            <Cpu className="size-4 text-blue-400 shrink-0" />
            <span>Individual &amp; team registration with instant QR pass &amp; PDF</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="size-4 text-cyan-400 shrink-0" />
            <span>Ranked tech quizzes, coding puzzles, and daily engineering challenges</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Trophy className="size-4 text-violet-400 shrink-0" />
            <span>Real-time leaderboard tracking and verified competition results</span>
          </div>
        </div>
      </div>

      <p className="mt-6 text-[11px] text-slate-500 leading-relaxed">
        By continuing, you agree to our{" "}
        <Link href="/privacy" className="text-cyan-400 hover:underline">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/terms" className="text-cyan-400 hover:underline">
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
    <main className="tech-grid-bg relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="absolute top-6 left-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-slate-950/70 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-cyan-400/40 hover:text-white transition"
        >
          <ArrowLeft className="size-3.5" />
          Back to Festival Home
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="glass-panel h-[420px] w-full max-w-md animate-pulse rounded-2xl p-8" />
        }
      >
        <LoginContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
