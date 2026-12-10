"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { QrPassCanvas } from "@/components/registration/qr-pass-canvas";
import {
  Calendar,
  Download,
  Gamepad2,
  LayoutDashboard,
  Medal,
  QrCode,
  Sparkles,
  User,
} from "lucide-react";
import type { ParticipantRow, ProfileRow } from "@/lib/auth/session";
import type { ScheduleWithEvent } from "@/lib/services/festival-data";

export interface DashboardRegistrationItem {
  id: string;
  event_slug: string;
  event_title: string;
  event_registration_code: string;
  participation_type: string;
  team_name: string | null;
  team_code: string | null;
  status: string;
  qr_token: string;
  checked_in_at: string | null;
  created_at: string;
  event_date: string;
  start_time: string;
  venue: string;
}

export interface DashboardGameScoreItem {
  id: string;
  game_slug: string;
  game_title: string;
  best_score: number;
  total_points: number;
  attempts_count: number;
}

const STATUS_STYLE: Record<string, string> = {
  confirmed: "border-[#6EE7B7] bg-[#ECFDF5] text-[#047857]",
  pending: "border-[#FCD34D] bg-[#FFFBEB] text-[#B45309]",
  waitlisted: "border-blue-300 bg-blue-50 text-[#1E40AF]",
  cancelled: "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]",
  rejected: "border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]",
};

export function ParticipantDashboardClient({
  profile,
  participant,
  initialRegistrations,
  schedules,
  gameScores,
  overallPoints,
  overallRank,
}: {
  profile: ProfileRow | null;
  participant: ParticipantRow | null;
  initialRegistrations: DashboardRegistrationItem[];
  schedules: ScheduleWithEvent[];
  gameScores: DashboardGameScoreItem[];
  overallPoints: number;
  overallRank: number | null;
}) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "registrations" | "schedule" | "games"
  >("overview");
  const [registrations, setRegistrations] = useState(initialRegistrations);

  useEffect(() => {
    if (!participant) return;
    const supabase = createClient();

    const regChannel = supabase
      .channel(`participant-regs-${participant.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "registrations",
          filter: `participant_id=eq.${participant.id}`,
        },
        (payload) => {
          const updated = payload.new as {
            id: string;
            status: string;
            checked_in_at: string | null;
          };
          setRegistrations((prev) =>
            prev.map((r) =>
              r.id === updated.id
                ? {
                    ...r,
                    status: updated.status,
                    checked_in_at: updated.checked_in_at,
                  }
                : r
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(regChannel);
    };
  }, [participant]);

  const navItems = [
    { id: "overview", label: "Overview & Pass", icon: LayoutDashboard },
    { id: "registrations", label: "My Events", icon: QrCode },
    { id: "schedule", label: "Schedule", icon: Calendar },
    { id: "games", label: "Games & Scores", icon: Gamepad2 },
  ] as const;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="minimal-card bg-[#FFFFFF] rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-3">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || "Participant"}
                className="size-11 rounded-full border border-[#2563EB] object-cover"
              />
            ) : (
              <div className="flex size-11 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
                <User className="size-5" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold text-[#172554]">
                {participant?.full_name || profile?.full_name || "Participant"}
              </p>
              <p className="truncate text-xs text-[#64748B]">{profile?.email}</p>
            </div>
          </div>

          <div className="rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#64748B]">
              Participant Pass ID
            </p>
            <p className="font-mono text-base font-bold text-[#172554]">
              {participant?.registration_code || "Pending Registration"}
            </p>
          </div>

          <nav className="flex flex-row flex-wrap lg:flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id
                    ? "bg-[#172554] text-[#FFFFFF]"
                    : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172554]"
                }`}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-6">
        {activeTab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="minimal-card bg-[#FFFFFF] rounded-lg p-5 border-t-2 border-t-[#2563EB]">
                <p className="text-xs text-[#64748B]">Registered Events</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#172554]">
                  {registrations.length}
                </p>
              </div>
              <div className="minimal-card bg-[#FFFFFF] rounded-lg p-5 border-t-2 border-t-[#0EA5E9]">
                <p className="text-xs text-[#64748B]">Overall Game Points</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#172554]">
                  {overallPoints}
                </p>
              </div>
              <div className="minimal-card bg-[#FFFFFF] rounded-lg p-5 border-t-2 border-t-[#4F46E5]">
                <p className="text-xs text-[#64748B]">Leaderboard Rank</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#172554]">
                  {overallRank ? `#${overallRank}` : "Unranked"}
                </p>
              </div>
            </div>

            {!participant ? (
              <div className="minimal-card bg-[#FFFFFF] rounded-lg p-8 text-center space-y-4">
                <Sparkles className="mx-auto size-10 text-[#2563EB]" aria-hidden="true" />
                <h2 className="font-heading text-2xl font-bold text-[#172554]">
                  Claim Your Unique TECH27 ID
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#64748B]">
                  Register for any TECHITHON&apos;27 event to generate your official{" "}
                  <code className="font-mono text-[#172554]">TECH27-XXXXXX</code> participant pass
                  and QR check-in token.
                </p>
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-md bg-gradient-to-r from-[#172554] to-[#2563EB] px-6 text-sm font-semibold text-white"
                >
                  Register for an Event
                </Link>
              </div>
            ) : (
              <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 grid gap-6 md:grid-cols-12 items-center">
                <div className="md:col-span-8 space-y-3">
                  <Badge className="border border-blue-200 bg-blue-50 text-[#1E40AF]">
                    Official Participant Profile
                  </Badge>
                  <h2 className="font-heading text-2xl font-bold text-[#172554]">
                    {participant.full_name}
                  </h2>
                  <div className="grid gap-2 text-xs text-[#475569] sm:grid-cols-2">
                    <p><span className="text-[#64748B]">College:</span> {participant.college}</p>
                    <p><span className="text-[#64748B]">Department:</span> {participant.department}</p>
                    <p><span className="text-[#64748B]">Year:</span> {participant.academic_year}</p>
                    <p><span className="text-[#64748B]">City:</span> {participant.city}</p>
                    <p><span className="text-[#64748B]">Mobile:</span> {participant.mobile}</p>
                    <p><span className="text-[#64748B]">Email:</span> {participant.email}</p>
                  </div>
                </div>
                <div className="md:col-span-4 flex justify-center">
                  <QrPassCanvas
                    qrToken={registrations[0]?.qr_token || participant.qr_token}
                    label={participant.registration_code}
                    size={130}
                  />
                </div>
              </div>
            )}

            <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-bold text-[#172554]">
                  My Event Registrations
                </h3>
                <Link
                  href="/register"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  + Register Another Event
                </Link>
              </div>
              {registrations.length === 0 ? (
                <p className="text-sm text-[#64748B]">No event registrations yet.</p>
              ) : (
                <div className="space-y-3">
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex flex-col justify-between gap-3 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-heading font-semibold text-[#172554]">
                            {reg.event_title}
                          </p>
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px] border-[#CBD5E1] bg-[#FFFFFF] text-[#172554]"
                          >
                            {reg.event_registration_code}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={STATUS_STYLE[reg.status] || ""}
                          >
                            {reg.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {reg.event_date} · {reg.venue}
                          {reg.team_name ? ` · Team: ${reg.team_name} (${reg.team_code})` : ""}
                        </p>
                      </div>
                      <a
                        href={`/api/registrations/${reg.id}/pdf`}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#172554] hover:border-[#2563EB] hover:text-[#2563EB]"
                      >
                        <Download className="size-3.5" aria-hidden="true" />
                        PDF Pass
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "registrations" && (
          <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-[#172554]">
                My Registered Events &amp; Check-In Passes
              </h2>
              <Link
                href="/register"
                className="rounded-md bg-[#172554] px-3.5 py-2 text-xs font-semibold text-white"
              >
                + Register New Event
              </Link>
            </div>
            {registrations.length === 0 ? (
              <p className="text-sm text-[#64748B]">You have not registered for any events yet.</p>
            ) : (
              <div className="grid gap-4">
                {registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex flex-col justify-between gap-5 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-5 md:flex-row md:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-lg font-bold text-[#172554]">
                          {reg.event_title}
                        </h3>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] border-[#CBD5E1] bg-[#FFFFFF] text-[#172554]"
                        >
                          {reg.event_registration_code}
                        </Badge>
                        <Badge variant="outline" className={STATUS_STYLE[reg.status] || ""}>
                          {reg.status}
                        </Badge>
                        {reg.checked_in_at && (
                          <Badge className="bg-[#ECFDF5] text-[#047857] border-[#6EE7B7]">
                            Checked In
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {reg.event_date} · {reg.start_time.slice(0, 5)} IST · {reg.venue}
                      </p>
                      <p className="text-xs text-[#475569] capitalize">
                        Mode: {reg.participation_type}
                        {reg.team_name ? ` — ${reg.team_name} (${reg.team_code})` : ""}
                      </p>
                      <div className="pt-2">
                        <a
                          href={`/api/registrations/${reg.id}/pdf`}
                          className="inline-flex h-9 items-center gap-2 rounded-md bg-[#172554] px-4 text-xs font-semibold text-white hover:bg-[#172554]/90"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          Download Confirmation PDF
                        </a>
                      </div>
                    </div>
                    <QrPassCanvas
                      qrToken={reg.qr_token}
                      label={reg.event_registration_code}
                      size={112}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#172554]">
              Festival Event Schedules
            </h2>
            <div className="space-y-3">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-[#2563EB]">
                      DAY 0{s.day_number} · {s.stage || "Main"}
                    </span>
                    <p className="font-heading font-semibold text-[#172554]">{s.title}</p>
                    <p className="text-xs text-[#64748B]">{s.venue}</p>
                  </div>
                  <span className="font-mono text-xs text-[#475569]">
                    {new Date(s.start_time).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Asia/Kolkata",
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "games" && (
          <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-[#172554] flex items-center gap-2">
                <Medal className="size-5 text-[#2563EB]" aria-hidden="true" />
                Your Game Scores &amp; Leaderboard Standing
              </h2>
              <Link href="/games" className="text-xs font-semibold text-[#2563EB] hover:underline">
                Play Games &rarr;
              </Link>
            </div>
            {gameScores.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                No games played yet. Visit the Game Arena to earn leaderboard points!
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {gameScores.map((gs) => (
                  <div
                    key={gs.id}
                    className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-heading font-semibold text-[#172554]">
                        {gs.game_title}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Attempts: {gs.attempts_count} · Cumulative: {gs.total_points} pts
                      </p>
                    </div>
                    <span className="font-mono text-lg font-bold text-[#2563EB]">
                      {gs.best_score} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
