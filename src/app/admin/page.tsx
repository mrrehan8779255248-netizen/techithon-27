import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import {
  AdminDashboardClient,
  type AdminRegistrationRow,
  type ContactInquiryRow,
} from "@/components/admin/admin-dashboard-client";
import { LoadingState } from "@/components/ui/loading-state";
import { requireAdminContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  getActiveGames,
  getActiveSponsors,
  getEventCategories,
  getPublishedAnnouncements,
  getSiteSettings,
} from "@/lib/services/festival-data";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Protected administrative control center for TECHITHON'27.",
};

async function AdminContent() {
  const ctx = await requireAdminContext();
  const supabase = await createClient();

  const [
    settings,
    categories,
    games,
    announcements,
    sponsors,
    eventsRes,
    regsRes,
    participantsCountRes,
    attemptsCountRes,
    winnersRes,
    inquiriesRes,
  ] = await Promise.all([
    getSiteSettings(),
    getEventCategories(),
    getActiveGames(),
    getPublishedAnnouncements(30),
    getActiveSponsors(),
    supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true }),
    supabase
      .from("registrations")
      .select(
        `
        id, status, participation_type, checked_in_at, created_at,
        participant:participants(registration_code, full_name, email, mobile, college, department, city),
        event:events(id, title),
        team:teams(name, team_code)
      `
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("participants").select("id", { count: "exact", head: true }),
    supabase.from("game_attempts").select("id", { count: "exact", head: true }),
    supabase
      .from("winners")
      .select("*, event:events(title)")
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const regs = (regsRes.data ?? []) as unknown as AdminRegistrationRow[];
  const stats = {
    totalParticipants: participantsCountRes.count ?? 0,
    confirmedRegistrations: regs.filter((r) => r.status === "confirmed").length,
    pendingRegistrations: regs.filter((r) => r.status === "pending").length,
    teamRegistrations: regs.filter((r) => r.participation_type === "team").length,
    gameAttempts: attemptsCountRes.count ?? 0,
  };

  return (
    <AdminDashboardClient
      roles={ctx.roles}
      stats={stats}
      initialRegistrations={regs}
      initialEvents={eventsRes.data ?? []}
      categories={categories}
      initialWinners={(winnersRes.data ?? []) as unknown as (Parameters<typeof AdminDashboardClient>[0]["initialWinners"])}
      games={games}
      initialAnnouncements={announcements}
      initialSponsors={sponsors}
      settings={settings}
      inquiries={(inquiriesRes.data ?? []) as ContactInquiryRow[]}
    />
  );
}

export default async function AdminPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-[#F8FAFC] py-10 sm:py-14 outline-none">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="rounded border-[#CBD5E1] bg-[#FFFFFF] text-[#172554] font-mono text-[11px]"
            >
              ROLE-BASED ADMIN CONSOLE
            </Badge>
            <h1 className="font-heading text-3xl font-bold text-[#172554] sm:text-4xl">
              TECHITHON&apos;27 Administration
            </h1>
          </div>

          <Suspense
            fallback={<LoadingState title="Loading administration console..." rows={6} />}
          >
            <AdminContent />
          </Suspense>
        </div>
      </main>
      <Footer contact={settings.contact_info} university={settings.university_info} />
    </div>
  );
}
