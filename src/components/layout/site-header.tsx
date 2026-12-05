import { Suspense } from "react";
import { getCurrentUserContext } from "@/lib/auth/session";
import { Navbar, type NavUserSummary } from "@/components/layout/navbar";

async function NavbarWithSession() {
  const ctx = await getCurrentUserContext();
  const summary: NavUserSummary | null = ctx
    ? {
        email: ctx.email,
        fullName: ctx.profile?.full_name ?? null,
        avatarUrl: ctx.profile?.avatar_url ?? null,
        registrationCode: ctx.participant?.registration_code ?? null,
        isAdmin: ctx.isAdmin,
        roles: ctx.roles,
      }
    : null;

  return <Navbar user={summary} />;
}

export function SiteHeader() {
  return (
    <Suspense fallback={<Navbar user={null} />}>
      <NavbarWithSession />
    </Suspense>
  );
}
