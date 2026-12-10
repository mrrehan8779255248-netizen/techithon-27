"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BarChart3,
  CheckCircle2,
  Download,
  Mail,
  QrCode,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AppRole } from "@/lib/auth/session";

export interface AdminRegistrationRow {
  id: string;
  event_slug: string;
  event_title: string;
  event_registration_code: string;
  status: string;
  participation_type: string;
  team_name: string | null;
  team_code: string | null;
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
}

export interface AdminStats {
  totalParticipants: number;
  confirmedRegistrations: number;
  pendingRegistrations: number;
  teamRegistrations: number;
  checkedInCount: number;
  gameEntries: number;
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

const REG_STATUSES = [
  "pending",
  "confirmed",
  "waitlisted",
  "cancelled",
  "rejected",
] as const;

export function AdminDashboardClient({
  roles,
  stats,
  initialRegistrations,
  inquiries,
}: {
  roles: AppRole[];
  stats: AdminStats;
  initialRegistrations: AdminRegistrationRow[];
  inquiries: ContactInquiryRow[];
}) {
  const [tab, setTab] = useState<"overview" | "participants" | "checkin" | "inquiries">(
    "overview"
  );
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [regSearch, setRegSearch] = useState("");
  const [regStatusFilter, setRegStatusFilter] = useState("all");

  const [qrInput, setQrInput] = useState("");
  const [checkinResult, setCheckinResult] = useState<{
    ok: boolean;
    message: string;
    data?: Record<string, string>;
  } | null>(null);

  const filteredRegs = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    return registrations.filter((r) => {
      if (regStatusFilter !== "all" && r.status !== regStatusFilter) return false;
      if (!q) return true;
      return (
        (r.participant?.full_name.toLowerCase().includes(q) ?? false) ||
        (r.participant?.registration_code.toLowerCase().includes(q) ?? false) ||
        r.event_registration_code.toLowerCase().includes(q) ||
        (r.participant?.email.toLowerCase().includes(q) ?? false) ||
        r.event_title.toLowerCase().includes(q)
      );
    });
  }, [registrations, regSearch, regStatusFilter]);

  const eventBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of registrations) {
      counts.set(r.event_title, (counts.get(r.event_title) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [registrations]);

  async function updateRegStatus(registrationId: string, status: string) {
    setFeedback(null);
    const res = await fetch("/api/admin/registrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId, status }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || "Failed to update registration status");
      return;
    }
    setRegistrations((prev) =>
      prev.map((r) => (r.id === registrationId ? { ...r, status } : r))
    );
    setFeedback(`Registration updated to ${status.toUpperCase()}.`);
  }

  async function handleQrCheckin(e: React.FormEvent) {
    e.preventDefault();
    setCheckinResult(null);
    const res = await fetch("/api/admin/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qrToken: qrInput }),
    });
    const json = await res.json();
    if (!res.ok) {
      setCheckinResult({
        ok: false,
        message: json.error || "QR verification failed",
      });
    } else {
      setCheckinResult({
        ok: true,
        message: "Participant checked in successfully.",
        data: json.checkin,
      });
      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === json.checkin.registration_id
            ? { ...r, checked_in_at: json.checkin.checked_in_at }
            : r
        )
      );
      setQrInput("");
    }
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "participants", label: "Registrations", icon: Users },
    { id: "checkin", label: "QR Check-In", icon: QrCode },
    { id: "inquiries", label: "User Inquiries", icon: Mail },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="minimal-card bg-[#FFFFFF] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? "bg-[#172554] text-white"
                  : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:text-[#172554]"
              }`}
            >
              <t.icon className="size-3.5" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {roles.map((r) => (
            <Badge
              key={r}
              variant="outline"
              className="border-blue-200 bg-blue-50 text-[#1E40AF] font-mono text-[10px] uppercase"
            >
              <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
              {r}
            </Badge>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-3 text-xs text-[#172554] flex items-center gap-2">
          <CheckCircle2 className="size-4 text-[#2563EB] shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: "Total Participants", val: stats.totalParticipants },
              { label: "Confirmed", val: stats.confirmedRegistrations },
              { label: "Pending Review", val: stats.pendingRegistrations },
              { label: "Team Entries", val: stats.teamRegistrations },
              { label: "Checked In", val: stats.checkedInCount },
              { label: "User Game Scores", val: stats.gameEntries },
            ].map((s) => (
              <div
                key={s.label}
                className="minimal-card bg-[#FFFFFF] rounded-lg p-5 border-t-2 border-t-[#2563EB]"
              >
                <p className="text-xs text-[#64748B]">{s.label}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#172554]">{s.val}</p>
              </div>
            ))}
          </div>

          <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#172554]">
              Registrations by Event Track
            </h2>
            {eventBreakdown.length === 0 ? (
              <p className="text-sm text-[#64748B]">No user registrations recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {eventBreakdown.map(([title, count]) => (
                  <div key={title} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#172554]">{title}</span>
                      <span className="font-mono text-[#2563EB] font-semibold">
                        {count} registered
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#E5E7EB]">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{
                          width: `${Math.min(100, Math.round((count / Math.max(1, registrations.length)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "participants" && (
        <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <Input
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Search TECH27, REG27, name, or email..."
                  className="pl-9 bg-[#FFFFFF] border-[#CBD5E1]"
                />
              </div>
              <select
                value={regStatusFilter}
                onChange={(e) => setRegStatusFilter(e.target.value)}
                className="h-10 rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-3 text-xs text-[#172554]"
              >
                <option value="all">All Statuses</option>
                {REG_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <a
              href="/api/admin/registrations?format=csv"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#172554] hover:border-[#2563EB]"
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F8FAFC] font-mono uppercase text-[#64748B]">
                <tr>
                  <th className="px-3 py-3">Pass / Reg ID</th>
                  <th className="px-3 py-3">Participant</th>
                  <th className="px-3 py-3">College &amp; Dept</th>
                  <th className="px-3 py-3">Event</th>
                  <th className="px-3 py-3">Mode</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {filteredRegs.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-3 py-3 font-mono text-[#172554]">
                      <p className="font-semibold">{r.participant?.registration_code}</p>
                      <p className="text-[11px] text-[#64748B]">{r.event_registration_code}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-semibold text-[#172554]">{r.participant?.full_name}</p>
                      <p className="text-[#64748B]">{r.participant?.email}</p>
                    </td>
                    <td className="px-3 py-3 text-[#475569]">
                      {r.participant?.college} ({r.participant?.department})
                    </td>
                    <td className="px-3 py-3 text-[#172554]">{r.event_title}</td>
                    <td className="px-3 py-3 capitalize text-[#475569]">
                      {r.participation_type}
                      {r.team_name ? ` (${r.team_name})` : ""}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => updateRegStatus(r.id, e.target.value)}
                        className="h-8 rounded border border-[#CBD5E1] bg-[#FFFFFF] px-2 text-xs text-[#172554]"
                      >
                        {REG_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-3 text-[#64748B]">
                      {r.checked_in_at
                        ? new Date(r.checked_in_at).toLocaleString("en-IN")
                        : "Pending"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "checkin" && (
        <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#172554]">
              Campus Attendance QR Verification Desk
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Paste or scan the participant&apos;s QR JSON payload or opaque UUID reference token.
              Check-in requires Confirmed status and prevents duplicate scans.
            </p>
          </div>
          <form onSubmit={handleQrCheckin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="qr-token-input">QR Payload or UUID Token</Label>
              <Input
                id="qr-token-input"
                required
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder='{"v":1,"ref":"..."} or UUID'
                className="bg-[#FFFFFF] border-[#CBD5E1] font-mono text-xs"
              />
            </div>
            <Button type="submit" className="bg-[#172554] text-white cursor-pointer">
              Verify &amp; Check In
            </Button>
          </form>

          {checkinResult && (
            <div
              className={`rounded-md border p-4 text-xs space-y-1 ${
                checkinResult.ok
                  ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#047857]"
                  : "border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]"
              }`}
            >
              <p className="font-semibold">{checkinResult.message}</p>
              {checkinResult.data && (
                <p>
                  {checkinResult.data.full_name} ({checkinResult.data.registration_code} ·{" "}
                  {checkinResult.data.event_registration_code}) — {checkinResult.data.event_title}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "inquiries" && (
        <div className="minimal-card bg-[#FFFFFF] rounded-lg p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#172554]">
            User Contact Inquiries
          </h2>
          {inquiries.length === 0 ? (
            <p className="text-sm text-[#64748B]">No contact inquiries submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-md border border-[#E5E7EB] bg-[#F8FAFC] p-4 space-y-1"
                >
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#172554]">
                      {inq.name} ({inq.email})
                    </span>
                    <span className="text-[#64748B]">
                      {new Date(inq.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#2563EB]">{inq.subject}</p>
                  <p className="text-xs text-[#475569]">{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
