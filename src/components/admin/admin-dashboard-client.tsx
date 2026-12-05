"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  Download,
  Gamepad2,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import type {
  AnnouncementRow,
  EventCategoryRow,
  EventRow,
  GameRow,
  SiteSettingsMap,
  SponsorRow,
  WinnerRow,
} from "@/lib/services/festival-data";
import type { AppRole } from "@/lib/auth/session";

export interface AdminRegistrationRow {
  id: string;
  status: string;
  participation_type: string;
  checked_in_at: string | null;
  created_at: string;
  participant: {
    registration_code: string;
    full_name: string;
    email: string;
    mobile: string;
    college: string;
    department: string;
    city: string;
  } | null;
  event: { id: string; title: string } | null;
  team: { name: string; team_code: string } | null;
}

export interface AdminStats {
  totalParticipants: number;
  confirmedRegistrations: number;
  pendingRegistrations: number;
  teamRegistrations: number;
  gameAttempts: number;
}

export interface ContactInquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export function AdminDashboardClient({
  roles,
  stats,
  initialRegistrations,
  initialEvents,
  categories,
  initialWinners,
  games,
  initialAnnouncements,
  initialSponsors,
  settings,
  inquiries,
}: {
  roles: AppRole[];
  stats: AdminStats;
  initialRegistrations: AdminRegistrationRow[];
  initialEvents: EventRow[];
  categories: EventCategoryRow[];
  initialWinners: (WinnerRow & { event: { title: string } | null })[];
  games: GameRow[];
  initialAnnouncements: AnnouncementRow[];
  initialSponsors: SponsorRow[];
  settings: SiteSettingsMap;
  inquiries: ContactInquiryRow[];
}) {
  const [tab, setTab] = useState<
    | "overview"
    | "participants"
    | "events"
    | "winners"
    | "games"
    | "comms"
    | "checkin"
  >("overview");

  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [events, setEvents] = useState(initialEvents);
  const [winners, setWinners] = useState(initialWinners);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [sponsors, setSponsors] = useState(initialSponsors);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filters
  const [regSearch, setRegSearch] = useState("");
  const [regStatusFilter, setRegStatusFilter] = useState("all");

  // QR Checkin
  const [qrInput, setQrInput] = useState("");
  const [checkinResult, setCheckinResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // New Event form
  const [evTitle, setEvTitle] = useState("");
  const [evSlug, setEvSlug] = useState("");
  const [evCat, setEvCat] = useState(categories[0]?.id ?? "");
  const [evShort, setEvShort] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evRules, setEvRules] = useState("1. Valid college ID required.\n2. Respect event deadlines.");
  const [evVenue, setEvVenue] = useState("Main Auditorium (Configurable)");
  const [evDate, setEvDate] = useState("2027-02-19");
  const [evCap, setEvCap] = useState("100");
  const [evMode, setEvMode] = useState<"individual" | "team" | "both">("both");

  // Winner form
  const [winEventId, setWinEventId] = useState(initialEvents[0]?.id ?? "");
  const [winPosition, setWinPosition] = useState<1 | 2 | 3>(1);
  const [winName, setWinName] = useState("");
  const [winMembers, setWinMembers] = useState("");
  const [winPrize, setWinPrize] = useState("");
  const [winNote, setWinNote] = useState("");
  const [winStatus, setWinStatus] = useState<"provisional" | "published">("provisional");

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annCategory, setAnnCategory] = useState<"notice" | "registration" | "schedule" | "competition" | "winner">("notice");

  // Game Question form
  const [qGameId, setQGameId] = useState(games[0]?.id ?? "");
  const [qPrompt, setQPrompt] = useState("");
  const [qOptions, setQOptions] = useState("Option A\nOption B\nOption C\nOption D");
  const [qAnswer, setQAnswer] = useState("");
  const [qPoints, setQPoints] = useState("20");

  // Settings form
  const [festDateDisplay, setFestDateDisplay] = useState(settings.festival_info.date_display);
  const [festStartIso, setFestStartIso] = useState(settings.festival_info.start_date);
  const [festVenue, setFestVenue] = useState(settings.festival_info.venue);
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorCat, setSponsorCat] = useState<"Title" | "Platinum" | "Gold" | "Silver" | "Academic" | "Community" | "Partner">("Gold");
  const [sponsorUrl, setSponsorUrl] = useState("");

  const filteredRegistrations = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      if (regStatusFilter !== "all" && r.status !== regStatusFilter) return false;
      if (!q) return true;
      return (
        (r.participant?.full_name.toLowerCase().includes(q) ?? false) ||
        (r.participant?.registration_code.toLowerCase().includes(q) ?? false) ||
        (r.participant?.email.toLowerCase().includes(q) ?? false) ||
        (r.event?.title.toLowerCase().includes(q) ?? false)
      );
    });
  }, [registrations, regSearch, regStatusFilter]);

  async function updateRegStatus(registrationId: string, status: string) {
    setFeedback(null);
    const res = await fetch("/api/admin/registrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId, status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(`Error: ${json.error}`);
      return;
    }
    setRegistrations((prev) =>
      prev.map((r) => (r.id === registrationId ? { ...r, status } : r))
    );
    setFeedback(`Updated registration ${json.result.registration_code} to ${status.toUpperCase()}.`);
  }

  async function toggleEventOpen(eventId: string, nextOpen: boolean) {
    const res = await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: eventId, isRegistrationOpen: nextOpen }),
    });
    const json = await res.json();
    if (res.ok && json.event) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === eventId ? { ...e, is_registration_open: nextOpen } : e
        )
      );
      setFeedback(`Event registration ${nextOpen ? "opened" : "closed"}.`);
    }
  }

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: evCat || null,
        slug: evSlug || evTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: evTitle,
        shortDescription: evShort,
        description: evDesc,
        rules: evRules,
        eligibility: "Open to all college students with valid institutional ID.",
        participationMode: evMode,
        minTeamSize: evMode === "team" ? 2 : 1,
        maxTeamSize: evMode === "individual" ? 1 : 4,
        eventDate: evDate,
        startTime: "10:00",
        endTime: "16:00",
        venue: evVenue,
        registrationDeadline: "2027-02-16T23:59:00+05:30",
        capacity: Number(evCap) || 100,
        isRegistrationOpen: true,
        isFeatured: false,
        organizingDepartment: "Atharva Engineering Department",
        contactPerson: "Event Coordinator",
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(`Error: ${json.error}`);
      return;
    }
    setEvents((prev) => [...prev, json.event]);
    setEvTitle("");
    setEvSlug("");
    setEvShort("");
    setEvDesc("");
    setFeedback(`Created event "${json.event.title}".`);
  }

  async function createWinner(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/winners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: winEventId,
        position: winPosition,
        winnerDisplayName: winName,
        memberNames: winMembers
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        prizeTitle: winPrize,
        announcementText: winNote,
        status: winStatus,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(`Error: ${json.error}`);
      return;
    }
    const ev = events.find((x) => x.id === winEventId);
    setWinners((prev) => [{ ...json.winner, event: ev ? { title: ev.title } : null }, ...prev]);
    setWinName("");
    setWinMembers("");
    setWinPrize("");
    setWinNote("");
    setFeedback(`Winner saved as ${winStatus.toUpperCase()}.`);
  }

  async function setWinnerStatus(winnerId: string, status: "published" | "unpublished") {
    const res = await fetch("/api/admin/winners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ winnerId, status }),
    });
    if (res.ok) {
      setWinners((prev) =>
        prev.map((w) => (w.id === winnerId ? { ...w, status } : w))
      );
      setFeedback(`Winner status updated to ${status.toUpperCase()} (audit logged).`);
    }
  }

  async function handleCheckin(e: React.FormEvent) {
    e.preventDefault();
    setCheckinResult(null);
    const res = await fetch("/api/admin/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qrToken: qrInput }),
    });
    const json = await res.json();
    if (!res.ok) {
      setCheckinResult({ ok: false, message: json.error || "Check-in rejected." });
    } else {
      const c = json.checkin;
      setCheckinResult({
        ok: true,
        message: `Checked in ${c.full_name} (${c.registration_code}) for ${c.event_title} at ${c.venue}.`,
      });
      setQrInput("");
    }
  }

  async function publishAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: annTitle,
        content: annContent,
        category: annCategory,
        isPinned: false,
        isPublished: true,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setAnnouncements((prev) => [json.announcement, ...prev]);
      setAnnTitle("");
      setAnnContent("");
      setFeedback("Announcement published live.");
    } else {
      setFeedback(`Error: ${json.error}`);
    }
  }

  async function addGameQuestion(e: React.FormEvent) {
    e.preventDefault();
    const game = games.find((g) => g.id === qGameId);
    const opts = qOptions
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId: qGameId,
        prompt: qPrompt,
        questionType:
          game?.game_type === "daily"
            ? "daily"
            : game?.game_type === "puzzle"
              ? "logic"
              : game?.game_type === "coding"
                ? "coding"
                : "mcq",
        options: opts,
        correctAnswer: qAnswer,
        points: Number(qPoints) || 20,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setQPrompt("");
      setQAnswer("");
      setFeedback("Game question & private answer key saved.");
    } else {
      setFeedback(`Error: ${json.error}`);
    }
  }

  async function saveFestivalConfig(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: "festival_info",
        value: {
          ...settings.festival_info,
          date_display: festDateDisplay,
          start_date: festStartIso,
          venue: festVenue,
          is_date_confirmed: true,
        },
      }),
    });
    if (res.ok) {
      setFeedback("Festival countdown date and venue configuration updated.");
    }
  }

  async function addSponsor(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_sponsor",
        sponsor: {
          name: sponsorName,
          category: sponsorCat,
          websiteUrl: sponsorUrl,
        },
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setSponsors((prev) => [...prev, json.sponsor]);
      setSponsorName("");
      setSponsorUrl("");
      setFeedback("Sponsor added.");
    } else {
      setFeedback(`Error: ${json.error}`);
    }
  }

  const navTabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "participants", label: "Participants", icon: Users },
    { id: "events", label: "Events", icon: Calendar },
    { id: "winners", label: "Winners", icon: Trophy },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "comms", label: "Comms & Config", icon: Settings },
    { id: "checkin", label: "QR Check-In", icon: QrCode },
  ] as const;

  const maxEventReg = Math.max(1, ...events.map((e) => e.registered_count));

  return (
    <div className="space-y-6">
      {/* Top Role Bar + Nav */}
      <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#172554] text-white"
                  : "text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              <t.icon className="size-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {roles.map((r) => (
            <Badge
              key={r}
              variant="outline"
              className="border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] font-mono text-[10px] uppercase"
            >
              <ShieldCheck className="mr-1 size-3" />
              {r}
            </Badge>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#172554] bg-[#F8FAFC] px-4 py-3 text-xs text-[#172554]">
          {feedback}
        </div>
      )}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="minimal-card bg-[#FFFFFF] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">Total Participants</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#172554]">
                {stats.totalParticipants}
              </p>
            </div>
            <div className="minimal-card bg-[#FFFFFF] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">Confirmed / Pending</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#047857]">
                {stats.confirmedRegistrations}{" "}
                <span className="text-base text-[#B45309]">
                  / {stats.pendingRegistrations}
                </span>
              </p>
            </div>
            <div className="minimal-card bg-[#FFFFFF] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">Events / Team Regs</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#172554]">
                {events.length}{" "}
                <span className="text-base text-[#64748B]">
                  / {stats.teamRegistrations} teams
                </span>
              </p>
            </div>
            <div className="minimal-card bg-[#FFFFFF] rounded-xl p-5">
              <p className="text-xs text-[#64748B]">Games / Published Winners</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#172554]">
                {stats.gameAttempts}{" "}
                <span className="text-base text-[#B45309]">
                  / {winners.filter((w) => w.status === "published").length}
                </span>
              </p>
            </div>
          </div>

          <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Event-Wise Registration Capacity
            </h2>
            <div className="space-y-3">
              {events.map((ev) => {
                const pct = Math.round((ev.registered_count / Math.max(1, maxEventReg)) * 100);
                return (
                  <div key={ev.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#172554] font-medium">{ev.title}</span>
                      <span className="font-mono text-[#172554]">
                        {ev.registered_count} / {ev.capacity}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F8FAFC]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PARTICIPANTS */}
      {tab === "participants" && (
        <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]" />
                <Input
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Search TECH27 ID, name, email, event..."
                  className="pl-9 bg-[#FFFFFF] border-[#CBD5E1]"
                />
              </div>
              <select
                value={regStatusFilter}
                onChange={(e) => setRegStatusFilter(e.target.value)}
                className="h-10 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="waitlisted">Waitlisted</option>
                <option value="cancelled">Cancelled</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <a
              href="/api/admin/registrations?format=csv"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#172554]"
            >
              <Download className="size-3.5" />
              Export CSV
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] text-[#64748B] font-mono uppercase">
                <tr>
                  <th className="py-3 pr-4">TECH27 ID</th>
                  <th className="py-3 pr-4">Participant</th>
                  <th className="py-3 pr-4">Event / Team</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredRegistrations.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-mono text-[#172554]">
                      {r.participant?.registration_code}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#172554]">{r.participant?.full_name}</p>
                      <p className="text-[#64748B]">{r.participant?.college}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="text-[#172554]">{r.event?.title}</p>
                      {r.team && (
                        <p className="text-[#64748B]">
                          {r.team.name} ({r.team.team_code})
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline" className="uppercase font-mono text-[10px]">
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <select
                        value={r.status}
                        onChange={(e) => updateRegStatus(r.id, e.target.value)}
                        className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2 py-1 text-xs text-[#172554]"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirm</option>
                        <option value="waitlisted">Waitlist</option>
                        <option value="cancelled">Cancel</option>
                        <option value="rejected">Reject</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredRegistrations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#64748B]">
                      No participant registrations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EVENTS */}
      {tab === "events" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Manage Festival Events
            </h2>
            <div className="space-y-3">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-heading font-semibold text-[#172554]">{ev.title}</p>
                    <p className="text-xs text-[#64748B]">
                      {ev.event_date} · {ev.registered_count}/{ev.capacity} seats · {ev.venue}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleEventOpen(ev.id, !ev.is_registration_open)}
                    className={`cursor-pointer ${
                      ev.is_registration_open
                        ? "border-[#6EE7B7] text-[#047857]"
                        : "border-[#FCD34D] text-[#B45309]"
                    }`}
                  >
                    {ev.is_registration_open ? "Open (Click to Close)" : "Closed (Click to Open)"}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={createEvent} className="lg:col-span-5 minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">Create New Event</h2>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input required value={evTitle} onChange={(e) => setEvTitle(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={evSlug} onChange={(e) => setEvSlug(e.target.value)} placeholder="auto-from-title" className="bg-[#FFFFFF]" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <select value={evCat} onChange={(e) => setEvCat(e.target.value)} className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2 text-xs text-[#172554]">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Short Description</Label>
              <Input required value={evShort} onChange={(e) => setEvShort(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Full Description</Label>
              <Textarea required rows={3} value={evDesc} onChange={(e) => setEvDesc(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Rules</Label>
              <Textarea required rows={2} value={evRules} onChange={(e) => setEvRules(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label>Date</Label>
                <Input type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} className="bg-[#FFFFFF]" />
              </div>
              <div className="space-y-1">
                <Label>Capacity</Label>
                <Input type="number" value={evCap} onChange={(e) => setEvCap(e.target.value)} className="bg-[#FFFFFF]" />
              </div>
              <div className="space-y-1">
                <Label>Mode</Label>
                <select value={evMode} onChange={(e) => setEvMode(e.target.value as "individual" | "team" | "both")} className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2 text-xs text-[#172554]">
                  <option value="both">Both</option>
                  <option value="individual">Solo</option>
                  <option value="team">Team</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Venue</Label>
              <Input required value={evVenue} onChange={(e) => setEvVenue(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <Button type="submit" className="w-full bg-[#172554] text-white cursor-pointer">
              Create Event
            </Button>
          </form>
        </div>
      )}

      {/* WINNERS */}
      {tab === "winners" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={createWinner} className="lg:col-span-5 minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">Add Competition Winner</h2>
            <div className="space-y-2">
              <Label>Event</Label>
              <select value={winEventId} onChange={(e) => setWinEventId(e.target.value)} className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]">
                {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Position</Label>
                <select value={winPosition} onChange={(e) => setWinPosition(Number(e.target.value) as 1 | 2 | 3)} className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]">
                  <option value={1}>1st Place</option>
                  <option value={2}>2nd Place</option>
                  <option value={3}>3rd Place</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Approval Status</Label>
                <select value={winStatus} onChange={(e) => setWinStatus(e.target.value as "provisional" | "published")} className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]">
                  <option value="provisional">Provisional (Draft)</option>
                  <option value="published">Published (Official)</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Winning Participant / Team Name</Label>
              <Input required value={winName} onChange={(e) => setWinName(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Member Names (comma-separated)</Label>
              <Input value={winMembers} onChange={(e) => setWinMembers(e.target.value)} placeholder="Aarav, Diya, Kabir" className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Prize / Achievement Title</Label>
              <Input required value={winPrize} onChange={(e) => setWinPrize(e.target.value)} placeholder="Winner Trophy + Certificate" className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Official Announcement Note</Label>
              <Textarea rows={2} value={winNote} onChange={(e) => setWinNote(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <Button type="submit" className="w-full bg-[#172554] text-white cursor-pointer">
              Save Winner Entry
            </Button>
          </form>

          <div className="lg:col-span-7 minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Results Verification &amp; Publishing
            </h2>
            {winners.length === 0 ? (
              <p className="text-sm text-[#64748B]">No winner records yet.</p>
            ) : (
              <div className="space-y-3">
                {winners.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          #{w.position}
                        </Badge>
                        <p className="font-semibold text-[#172554]">{w.winner_display_name}</p>
                        <Badge
                          className={
                            w.status === "published"
                              ? "bg-[#ECFDF5] text-[#047857]"
                              : "bg-[#FFFBEB] text-[#B45309]"
                          }
                        >
                          {w.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {w.event?.title} · {w.prize_title}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {w.status !== "published" ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setWinnerStatus(w.id, "published")}
                          className="bg-emerald-600 text-white text-xs cursor-pointer"
                        >
                          Publish
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setWinnerStatus(w.id, "unpublished")}
                          className="border-[#FCD34D] text-[#B45309] text-xs cursor-pointer"
                        >
                          Unpublish
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* GAMES */}
      {tab === "games" && (
        <form onSubmit={addGameQuestion} className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 max-w-2xl space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#172554]">
            Add Game Challenge Question (Private Answer Key)
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Game Module</Label>
              <select value={qGameId} onChange={(e) => setQGameId(e.target.value)} className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]">
                {games.filter((g) => g.game_type !== "memory").map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Points</Label>
              <Input type="number" value={qPoints} onChange={(e) => setQPoints(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Question Prompt</Label>
            <Textarea required rows={3} value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} className="bg-[#FFFFFF]" />
          </div>
          <div className="space-y-2">
            <Label>Options (one per line)</Label>
            <Textarea required rows={4} value={qOptions} onChange={(e) => setQOptions(e.target.value)} className="bg-[#FFFFFF] font-mono text-xs" />
          </div>
          <div className="space-y-2">
            <Label>Exact Correct Answer (stored in non-exposed private schema)</Label>
            <Input required value={qAnswer} onChange={(e) => setQAnswer(e.target.value)} className="bg-[#FFFFFF]" />
          </div>
          <Button type="submit" className="bg-[#172554] text-white cursor-pointer">
            Save Question
          </Button>
        </form>
      )}

      {/* COMMS, SPONSORS, SETTINGS, INQUIRIES */}
      {tab === "comms" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={publishAnnouncement} className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554] flex items-center gap-2">
              <Bell className="size-4 text-[#172554]" />
              Publish Live Announcement
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Input required placeholder="Announcement title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} className="bg-[#FFFFFF]" />
              <select value={annCategory} onChange={(e) => setAnnCategory(e.target.value as typeof annCategory)} className="h-9 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2 text-xs text-[#172554]">
                <option value="notice">Notice</option>
                <option value="registration">Registration</option>
                <option value="schedule">Schedule</option>
                <option value="competition">Competition</option>
                <option value="winner">Winner</option>
              </select>
            </div>
            <Textarea required rows={3} placeholder="Announcement details..." value={annContent} onChange={(e) => setAnnContent(e.target.value)} className="bg-[#FFFFFF]" />
            <Button type="submit" className="bg-[#172554] text-white cursor-pointer">
              Publish Announcement ({announcements.length} total)
            </Button>
          </form>

          <form onSubmit={saveFestivalConfig} className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554] flex items-center gap-2">
              <Settings className="size-4 text-[#172554]" />
              Configure Festival Date &amp; Venue
            </h2>
            <div className="space-y-2">
              <Label>Date Display String</Label>
              <Input value={festDateDisplay} onChange={(e) => setFestDateDisplay(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <div className="space-y-2">
              <Label>Countdown Target ISO (IST +05:30)</Label>
              <Input value={festStartIso} onChange={(e) => setFestStartIso(e.target.value)} className="bg-[#FFFFFF] font-mono text-xs" />
            </div>
            <div className="space-y-2">
              <Label>Campus Venue</Label>
              <Input value={festVenue} onChange={(e) => setFestVenue(e.target.value)} className="bg-[#FFFFFF]" />
            </div>
            <Button type="submit" className="bg-[#172554] text-white cursor-pointer">
              Save Festival Config
            </Button>
          </form>

          <form onSubmit={addSponsor} className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Add Sponsor / Partner ({sponsors.length} active)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Input required placeholder="Sponsor Name" value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} className="bg-[#FFFFFF]" />
              <select value={sponsorCat} onChange={(e) => setSponsorCat(e.target.value as typeof sponsorCat)} className="h-9 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-2 text-xs text-[#172554]">
                <option value="Title">Title</option>
                <option value="Platinum">Platinum</option>
                <option value="Gold">Gold</option>
                <option value="Silver">Silver</option>
                <option value="Academic">Academic</option>
                <option value="Community">Community</option>
                <option value="Partner">Partner</option>
              </select>
            </div>
            <Input placeholder="https://sponsor-website.com" value={sponsorUrl} onChange={(e) => setSponsorUrl(e.target.value)} className="bg-[#FFFFFF]" />
            <Button type="submit" variant="outline" className="border-[#172554] text-[#172554] cursor-pointer">
              Add Sponsor
            </Button>
          </form>

          <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 space-y-3">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Recent Contact Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-xs text-[#64748B]">No inquiries submitted yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs">
                    <p className="font-semibold text-[#172554]">{inq.subject}</p>
                    <p className="text-[#64748B]">{inq.name} · {inq.email}</p>
                    <p className="mt-1 text-[#475569]">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR CHECK-IN DESK */}
      {tab === "checkin" && (
        <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 max-w-xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-heading text-xl font-bold text-[#172554] flex items-center gap-2">
              <QrCode className="size-5 text-[#172554]" />
              Staff QR Attendance Check-In
            </h2>
            <p className="text-xs text-[#64748B]">
              Paste or scan a participant&apos;s QR verification payload or UUID reference. Only
              confirmed registrations can check in, and duplicate check-ins are blocked by Postgres.
            </p>
          </div>

          <form onSubmit={handleCheckin} className="space-y-3">
            <Label htmlFor="qr-token-input">QR Reference Token / Scanned Payload</Label>
            <Input
              id="qr-token-input"
              required
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder='Paste UUID or {"v":1,"ref":"..."}'
              className="bg-[#FFFFFF] border-[#CBD5E1] font-mono text-xs"
            />
            <Button type="submit" className="w-full bg-[#172554] text-white cursor-pointer">
              Verify &amp; Record Attendance
            </Button>
          </form>

          {checkinResult && (
            <div
              role="alert"
              className={`rounded-xl border p-4 text-xs flex items-start gap-2.5 ${
                checkinResult.ok
                  ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
              }`}
            >
              {checkinResult.ok && <CheckCircle2 className="size-4 shrink-0 mt-0.5" />}
              <span>{checkinResult.message}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
