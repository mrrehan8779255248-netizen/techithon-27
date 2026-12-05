"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { QrPassCanvas } from "@/components/registration/qr-pass-canvas";
import {
  Bell,
  Calendar,
  Download,
  Gamepad2,
  LayoutDashboard,
  Medal,
  QrCode,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import type { ParticipantRow, ProfileRow } from "@/lib/auth/session";
import type {
  AnnouncementRow,
  ScheduleWithEvent,
  WinnerRow,
} from "@/lib/services/festival-data";

export interface DashboardRegistrationItem {
  id: string;
  status: string;
  participation_type: string;
  qr_token: string;
  checked_in_at: string | null;
  created_at: string;
  event: {
    id: string;
    title: string;
    slug: string;
    event_date: string;
    start_time: string;
    end_time: string;
    venue: string;
  } | null;
  team: {
    id: string;
    name: string;
    team_code: string;
  } | null;
}

export interface DashboardGameScoreItem {
  id: string;
  best_score: number;
  total_points: number;
  attempts_count: number;
  game: {
    title: string;
    slug: string;
    max_points: number;
  } | null;
}

const STATUS_STYLE: Record<string, string> = {
  confirmed: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  pending: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  waitlisted: "border-blue-400/40 bg-blue-500/15 text-blue-300",
  cancelled: "border-slate-500/40 bg-slate-500/15 text-slate-300",
  rejected: "border-red-400/40 bg-red-500/15 text-red-300",
};

export function ParticipantDashboardClient({
  profile,
  participant,
  initialRegistrations,
  schedules,
  initialAnnouncements,
  gameScores,
  overallPoints,
  overallRank,
  winners,
}: {
  profile: ProfileRow | null;
  participant: ParticipantRow | null;
  initialRegistrations: DashboardRegistrationItem[];
  schedules: ScheduleWithEvent[];
  initialAnnouncements: AnnouncementRow[];
  gameScores: DashboardGameScoreItem[];
  overallPoints: number;
  overallRank: number | null;
  winners: (WinnerRow & { event: { title: string; slug: string } | null })[];
}) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "registrations" | "schedule" | "announcements" | "games"
  >("overview");
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);

  // Realtime subscriptions for announcements & registration status updates
  useEffect(() => {
    const supabase = createClient();

    const annChannel = supabase
      .channel("participant-announcements")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "announcements" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as AnnouncementRow;
            if (row.is_published) {
              setAnnouncements((prev) => [row, ...prev]);
            }
          }
        }
      )
      .subscribe();

    const regChannel = participant
      ? supabase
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
          .subscribe()
      : null;

    return () => {
      supabase.removeChannel(annChannel);
      if (regChannel) supabase.removeChannel(regChannel);
    };
  }, [participant]);

  const navItems = [
    { id: "overview", label: "Overview & Pass", icon: LayoutDashboard },
    { id: "registrations", label: "My Events", icon: QrCode },
    { id: "schedule", label: "Schedule", icon: Calendar },
    { id: "announcements", label: "Announcements", icon: Bell },
    { id: "games", label: "Games & Results", icon: Gamepad2 },
  ] as const;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-3">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || "Participant"}
                className="size-11 rounded-full border border-cyan-400/40 object-cover"
              />
            ) : (
              <div className="flex size-11 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-300">
                <User className="size-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-heading text-sm font-bold text-white">
                {participant?.full_name || profile?.full_name || "Participant"}
              </p>
              <p className="truncate text-xs text-slate-400">{profile?.email}</p>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-[#040814]/80 p-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Registration ID
            </p>
            <p className="font-mono text-base font-bold text-cyan-300">
              {participant?.registration_code || "Pending Registration"}
            </p>
          </div>

          <nav className="flex flex-row flex-wrap lg:flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  activeTab === item.id
                    ? "bg-gradient-to-r from-blue-600/25 to-cyan-500/20 text-cyan-200 border border-cyan-500/35"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon className="size-4 shrink-0" />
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
              <div className="glass-panel rounded-xl p-5">
                <p className="text-xs text-slate-400">Registered Events</p>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {registrations.length}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-5">
                <p className="text-xs text-slate-400">Overall Game Points</p>
                <p className="mt-1 font-mono text-2xl font-bold text-cyan-400">
                  {overallPoints}
                </p>
              </div>
              <div className="glass-panel rounded-xl p-5">
                <p className="text-xs text-slate-400">Leaderboard Rank</p>
                <p className="mt-1 font-mono text-2xl font-bold text-violet-300">
                  {overallRank ? `#${overallRank}` : "Unranked"}
                </p>
              </div>
            </div>

            {!participant ? (
              <div className="glass-panel rounded-2xl p-8 text-center space-y-4">
                <Sparkles className="mx-auto size-10 text-cyan-400" />
                <h2 className="font-heading text-2xl font-bold text-white">
                  Claim Your Unique TECH27 ID
                </h2>
                <p className="mx-auto max-w-md text-sm text-slate-400">
                  Register for any TECHITHON&apos;27 event to generate your official{" "}
                  <code className="font-mono text-cyan-300">TECH27-XXXXXX</code> participant pass
                  and QR check-in token.
                </p>
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 text-sm font-semibold text-white"
                >
                  Register for an Event
                </Link>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-6 grid gap-6 md:grid-cols-12 items-center">
                <div className="md:col-span-8 space-y-3">
                  <Badge className="border border-cyan-500/35 bg-cyan-500/10 text-cyan-300">
                    Official Participant Profile
                  </Badge>
                  <h2 className="font-heading text-2xl font-bold text-white">
                    {participant.full_name}
                  </h2>
                  <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
                    <p><span className="text-slate-500">College:</span> {participant.college}</p>
                    <p><span className="text-slate-500">Department:</span> {participant.department}</p>
                    <p><span className="text-slate-500">Year:</span> {participant.academic_year}</p>
                    <p><span className="text-slate-500">City:</span> {participant.city}</p>
                    <p><span className="text-slate-500">Mobile:</span> {participant.mobile}</p>
                    <p><span className="text-slate-500">Email:</span> {participant.email}</p>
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

            {/* Quick Registrations Preview */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-bold text-white">
                  Recent Event Registrations
                </h3>
                <Link href="/register" className="text-xs font-semibold text-cyan-400 hover:underline">
                  + Register Another Event
                </Link>
              </div>
              {registrations.length === 0 ? (
                <p className="text-sm text-slate-400">No event registrations yet.</p>
              ) : (
                <div className="space-y-3">
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#040814]/80 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-heading font-semibold text-white">
                            {reg.event?.title}
                          </p>
                          <Badge
                            variant="outline"
                            className={STATUS_STYLE[reg.status] || ""}
                          >
                            {reg.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-400">
                          {reg.event?.event_date} · {reg.event?.venue}
                          {reg.team ? ` · Team: ${reg.team.name} (${reg.team.team_code})` : ""}
                        </p>
                      </div>
                      <a
                        href={`/api/registrations/${reg.id}/pdf`}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                      >
                        <Download className="size-3.5" />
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
          <div className="glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-white">
                My Registered Events &amp; Check-In Passes
              </h2>
              <Link
                href="/register"
                className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2 text-xs font-semibold text-white"
              >
                + Register New Event
              </Link>
            </div>
            {registrations.length === 0 ? (
              <p className="text-sm text-slate-400">You have not registered for any events yet.</p>
            ) : (
              <div className="grid gap-4">
                {registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex flex-col justify-between gap-5 rounded-xl border border-white/10 bg-[#040814]/80 p-5 md:flex-row md:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-lg font-bold text-white">
                          {reg.event?.title}
                        </h3>
                        <Badge variant="outline" className={STATUS_STYLE[reg.status] || ""}>
                          {reg.status}
                        </Badge>
                        {reg.checked_in_at && (
                          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                            Checked In
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {reg.event?.event_date} · {reg.event?.start_time.slice(0, 5)} IST ·{" "}
                        {reg.event?.venue}
                      </p>
                      <p className="text-xs text-slate-300 capitalize">
                        Mode: {reg.participation_type}
                        {reg.team ? ` — ${reg.team.name} (${reg.team.team_code})` : ""}
                      </p>
                      <div className="pt-2">
                        <a
                          href={`/api/registrations/${reg.id}/pdf`}
                          className="inline-flex h-9 items-center gap-2 rounded-lg bg-cyan-500/15 border border-cyan-500/35 px-4 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
                        >
                          <Download className="size-3.5" />
                          Download Confirmation PDF
                        </a>
                      </div>
                    </div>
                    <QrPassCanvas
                      qrToken={reg.qr_token}
                      label={participant?.registration_code || "PASS"}
                      size={112}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "schedule" && (
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-xl font-bold text-white">
              Festival Event Schedules
            </h2>
            <div className="space-y-3">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#040814]/80 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="font-mono text-[11px] text-cyan-400">
                      DAY 0{s.day_number} · {s.stage || "Main"}
                    </span>
                    <p className="font-heading font-semibold text-white">{s.title}</p>
                    <p className="text-xs text-slate-400">{s.venue}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-300">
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

        {activeTab === "announcements" && (
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-white">
                Live Announcements
              </h2>
              <Badge
                variant="outline"
                className="border-emerald-400/40 bg-emerald-500/10 text-emerald-300 font-mono text-[10px]"
              >
                REALTIME
              </Badge>
            </div>
            <div className="space-y-3">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-white/10 bg-[#040814]/80 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="border-cyan-500/30 text-cyan-300 uppercase font-mono text-[10px]"
                    >
                      {a.category}
                    </Badge>
                    <span className="text-[11px] text-slate-500">
                      {a.published_at
                        ? new Date(a.published_at).toLocaleDateString("en-IN")
                        : ""}
                    </span>
                  </div>
                  <h3 className="font-heading font-semibold text-white">{a.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "games" && (
          <div className="space-y-6">
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
                  <Medal className="size-5 text-cyan-400" />
                  Your Game Scores &amp; Leaderboard Standing
                </h2>
                <Link href="/games" className="text-xs font-semibold text-cyan-400 hover:underline">
                  Play Games &rarr;
                </Link>
              </div>
              {gameScores.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No games played yet. Visit the Game Arena to earn leaderboard points!
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {gameScores.map((gs) => (
                    <div
                      key={gs.id}
                      className="rounded-xl border border-white/10 bg-[#040814]/80 p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-heading font-semibold text-white">
                          {gs.game?.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          Attempts: {gs.attempts_count}
                        </p>
                      </div>
                      <span className="font-mono text-lg font-bold text-cyan-400">
                        {gs.best_score}/{gs.game?.max_points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-xl font-bold text-white flex items-center gap-2">
                  <Trophy className="size-5 text-amber-400" />
                  Official Competition Results
                </h2>
                <Link href="/winners" className="text-xs font-semibold text-cyan-400 hover:underline">
                  Winners Podium &rarr;
                </Link>
              </div>
              {winners.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Official winners will appear here once published by Results Managers.
                </p>
              ) : (
                <div className="space-y-3">
                  {winners.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-xl border border-white/10 bg-[#040814]/80 p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-mono text-[11px] text-amber-300">
                          Position #{w.position} · {w.event?.title}
                        </p>
                        <p className="font-heading font-semibold text-white">
                          {w.winner_display_name}
                        </p>
                      </div>
                      <Badge className="bg-amber-500/15 text-amber-300 border-amber-400/30">
                        {w.prize_title}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
