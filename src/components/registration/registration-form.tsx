"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { QrPassCanvas } from "@/components/registration/qr-pass-canvas";
import type {
  CustomRegistrationField,
  EventWithCategory,
} from "@/lib/services/festival-data";
import type { ParticipantRow, ProfileRow } from "@/lib/auth/session";

const ACADEMIC_YEARS = [
  "FE / 1st Year",
  "SE / 2nd Year",
  "TE / 3rd Year",
  "BE / Final Year",
  "PG / Masters",
  "Other",
] as const;

interface TeamMemberDraft {
  name: string;
  email: string;
  mobile: string;
}

interface RegistrationSuccessData {
  registration_id: string;
  registration_code: string;
  qr_token: string;
  status: string;
  team_code: string | null;
  event_title: string;
}

export function RegistrationForm({
  events,
  customFields,
  profile,
  participant,
  defaultEmail,
  initialEventSlug,
  existingEventIds,
}: {
  events: EventWithCategory[];
  customFields: CustomRegistrationField[];
  profile: ProfileRow | null;
  participant: ParticipantRow | null;
  defaultEmail: string;
  initialEventSlug?: string;
  existingEventIds: string[];
}) {
  const initialEvent =
    events.find((e) => e.slug === initialEventSlug) ??
    events.find((e) => !existingEventIds.includes(e.id) && e.is_registration_open) ??
    events[0];

  const [eventId, setEventId] = useState(initialEvent?.id ?? "");
  const [fullName, setFullName] = useState(
    participant?.full_name || profile?.full_name || ""
  );
  const [email, setEmail] = useState(
    participant?.email || profile?.email || defaultEmail
  );
  const [mobile, setMobile] = useState(
    participant?.mobile || profile?.phone || ""
  );
  const [college, setCollege] = useState(
    participant?.college || profile?.college || ""
  );
  const [department, setDepartment] = useState(
    participant?.department || profile?.department || ""
  );
  const [academicYear, setAcademicYear] = useState<string>(
    participant?.academic_year || profile?.academic_year || "SE / 2nd Year"
  );
  const [city, setCity] = useState(participant?.city || profile?.city || "Mumbai");

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === eventId) ?? null,
    [events, eventId]
  );

  const [participationType, setParticipationType] = useState<"individual" | "team">(
    selectedEvent?.participation_mode === "team" ? "team" : "individual"
  );
  const [teamName, setTeamName] = useState("");
  const [teamMembers, setTeamMembers] = useState<TeamMemberDraft[]>([
    { name: "", email: "", mobile: "" },
  ]);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<RegistrationSuccessData | null>(
    null
  );
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setNowMs(Date.now()), 0);
    return () => clearTimeout(t);
  }, []);

  const handleEventChange = (nextEventId: string) => {
    setEventId(nextEventId);
    const ev = events.find((e) => e.id === nextEventId);
    if (ev?.participation_mode === "team") {
      setParticipationType("team");
    } else if (ev?.participation_mode === "individual") {
      setParticipationType("individual");
    }
  };

  const addMember = () => {
    if (!selectedEvent) return;
    if (1 + teamMembers.length >= selectedEvent.max_team_size) return;
    setTeamMembers((prev) => [...prev, { name: "", email: "", mobile: "" }]);
  };

  const removeMember = (index: number) => {
    setTeamMembers((prev) => prev.filter((_, i) => i !== index));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        eventId,
        fullName,
        email,
        mobile,
        college,
        department,
        academicYear,
        city,
        participationType,
        teamName: participationType === "team" ? teamName : undefined,
        teamMembers:
          participationType === "team"
            ? teamMembers.filter((m) => m.name.trim() || m.email.trim())
            : [],
        customAnswers,
        consentAccepted,
      };

      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed. Please review your details.");
      } else {
        setConfirmation(data.registration);
      }
    } catch {
      setError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="glass-panel rounded-2xl p-6 sm:p-10 space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <Badge className="border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="mr-1.5 size-3.5" />
              Registration Recorded
            </Badge>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              You&apos;re Registered for {confirmation.event_title}
            </h2>
            <p className="text-sm text-slate-400">
              A confirmation notice has been logged/dispatched to{" "}
              <span className="text-slate-200">{email}</span>.
            </p>
          </div>
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 text-center">
            <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
              Unique Registration ID
            </p>
            <p className="font-mono text-xl font-bold text-white">
              {confirmation.registration_code}
            </p>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7 space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#040814]/80 p-4">
              <div>
                <p className="text-xs text-slate-400">Participant</p>
                <p className="font-semibold text-white">{fullName}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Status</p>
                <p className="font-semibold uppercase text-amber-300">
                  {confirmation.status}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Format</p>
                <p className="capitalize text-white">{participationType}</p>
              </div>
              {confirmation.team_code && (
                <div>
                  <p className="text-xs text-slate-400">Team Code</p>
                  <p className="font-mono text-cyan-300">{confirmation.team_code}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={`/api/registrations/${confirmation.registration_id}/pdf`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 text-sm font-semibold text-white hover:opacity-95"
              >
                <Download className="size-4" />
                Download Confirmation PDF
              </a>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-slate-900/70 px-5 text-sm font-semibold text-slate-200 hover:border-cyan-400/40"
              >
                Go to Participant Dashboard
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <QrPassCanvas
              qrToken={confirmation.qr_token}
              label={confirmation.registration_code}
            />
          </div>
        </div>
      </div>
    );
  }

  const alreadyRegisteredForSelected =
    selectedEvent && existingEventIds.includes(selectedEvent.id);

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-8">
      {participant && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs">
          <span className="text-cyan-200">
            Your existing TECHITHON&apos;27 Participant ID will be reused across events:
          </span>
          <span className="font-mono font-bold text-white">
            {participant.registration_code}
          </span>
        </div>
      )}

      {/* Event Selection */}
      <div className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-white">
          1. Select Competition Track
        </h2>
        <div className="space-y-2">
          <Label htmlFor="reg-event">Technical Event</Label>
          <select
            id="reg-event"
            value={eventId}
            onChange={(e) => handleEventChange(e.target.value)}
            required
            className="flex h-11 w-full rounded-lg border border-white/15 bg-[#040814] px-3 text-sm text-white outline-none focus:border-cyan-400"
          >
            {events.map((ev) => {
              const isFull = ev.registered_count >= ev.capacity;
              const closed =
                !ev.is_registration_open ||
                isFull ||
                (nowMs !== null &&
                  new Date(ev.registration_deadline).getTime() <= nowMs);
              const registered = existingEventIds.includes(ev.id);
              return (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.registered_count}/{ev.capacity} seats)
                  {registered ? " — Already Registered" : closed ? " — Closed" : ""}
                </option>
              );
            })}
          </select>
        </div>

        {alreadyRegisteredForSelected && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            You already have an active registration for this event. View it in your{" "}
            <Link href="/dashboard" className="underline font-semibold">
              Participant Dashboard
            </Link>
            .
          </div>
        )}
      </div>

      {/* Personal Details */}
      <div className="space-y-4 border-t border-white/10 pt-6">
        <h2 className="font-heading text-xl font-bold text-white">
          2. Personal &amp; Academic Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              name="fullName"
              autoComplete="name"
              enterKeyHint="next"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Priya Deshmukh"
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email Address (Google Account)</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile Number</Label>
            <Input
              id="mobile"
              name="mobile"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="college">College / University</Label>
            <Input
              id="college"
              name="college"
              autoComplete="organization"
              enterKeyHint="next"
              required
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="Atharva University, Mumbai"
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Computer Engineering / IT / AI&DS"
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="academicYear">Academic Year</Label>
            <select
              id="academicYear"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-white/15 bg-[#040814] px-3 text-sm text-white outline-none focus:border-cyan-400"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mumbai"
              className="bg-[#040814]/80 border-white/15"
            />
          </div>
        </div>
      </div>

      {/* Participation Type & Team Members */}
      {selectedEvent && (
        <div className="space-y-4 border-t border-white/10 pt-6">
          <h2 className="font-heading text-xl font-bold text-white">
            3. Participation Mode
          </h2>
          <div className="flex flex-wrap gap-3">
            {selectedEvent.participation_mode !== "team" && (
              <button
                type="button"
                onClick={() => setParticipationType("individual")}
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
                  participationType === "individual"
                    ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                    : "border-white/15 bg-[#040814]/60 text-slate-400"
                }`}
              >
                Individual Participation
              </button>
            )}
            {selectedEvent.participation_mode !== "individual" && (
              <button
                type="button"
                onClick={() => setParticipationType("team")}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition cursor-pointer ${
                  participationType === "team"
                    ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                    : "border-white/15 bg-[#040814]/60 text-slate-400"
                }`}
              >
                <Users className="size-4" />
                Team ({selectedEvent.min_team_size}–{selectedEvent.max_team_size} members)
              </button>
            )}
          </div>

          {participationType === "team" && (
            <div className="space-y-4 rounded-xl border border-white/10 bg-[#040814]/70 p-5">
              <div className="space-y-2">
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Quantum Builders"
                  className="bg-[#040814] border-white/15"
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  Team Members (excluding you as Team Leader). Total allowed:{" "}
                  {selectedEvent.min_team_size}–{selectedEvent.max_team_size}.
                </p>
                {1 + teamMembers.length < selectedEvent.max_team_size && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={addMember}
                    className="border-cyan-500/30 text-cyan-300 cursor-pointer"
                  >
                    <Plus className="mr-1 size-3.5" />
                    Add Member
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {teamMembers.map((member, idx) => (
                  <div
                    key={idx}
                    className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/60 p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <Input
                      placeholder={`Member ${idx + 2} Full Name`}
                      value={member.name}
                      onChange={(e) => {
                        const next = [...teamMembers];
                        next[idx].name = e.target.value;
                        setTeamMembers(next);
                      }}
                      className="sm:col-span-4 bg-[#040814] border-white/15"
                    />
                    <Input
                      type="email"
                      placeholder="Member Email"
                      value={member.email}
                      onChange={(e) => {
                        const next = [...teamMembers];
                        next[idx].email = e.target.value;
                        setTeamMembers(next);
                      }}
                      className="sm:col-span-4 bg-[#040814] border-white/15"
                    />
                    <Input
                      placeholder="Mobile (optional)"
                      value={member.mobile}
                      onChange={(e) => {
                        const next = [...teamMembers];
                        next[idx].mobile = e.target.value;
                        setTeamMembers(next);
                      }}
                      className="sm:col-span-3 bg-[#040814] border-white/15"
                    />
                    <button
                      type="button"
                      onClick={() => removeMember(idx)}
                      className="sm:col-span-1 inline-flex justify-center text-red-400 hover:text-red-300 cursor-pointer"
                      aria-label="Remove member"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Admin-Configurable Additional Fields */}
      {customFields.length > 0 && (
        <div className="space-y-4 border-t border-white/10 pt-6">
          <h2 className="font-heading text-xl font-bold text-white">
            4. Additional Participant Info
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {customFields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={`cf-${field.id}`}>
                  {field.label} {field.required ? "*" : ""}
                </Label>
                {field.type === "select" ? (
                  <select
                    id={`cf-${field.id}`}
                    required={field.required}
                    value={customAnswers[field.id] ?? ""}
                    onChange={(e) =>
                      setCustomAnswers((prev) => ({
                        ...prev,
                        [field.id]: e.target.value,
                      }))
                    }
                    className="flex h-10 w-full rounded-lg border border-white/15 bg-[#040814] px-3 text-sm text-white"
                  >
                    <option value="">Select...</option>
                    {(field.options ?? []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={`cf-${field.id}`}
                    required={field.required}
                    placeholder={field.placeholder || ""}
                    value={customAnswers[field.id] ?? ""}
                    onChange={(e) =>
                      setCustomAnswers((prev) => ({
                        ...prev,
                        [field.id]: e.target.value,
                      }))
                    }
                    className="bg-[#040814]/80 border-white/15"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Consent */}
      <div className="space-y-4 border-t border-white/10 pt-6">
        <label className="flex items-start gap-3 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={consentAccepted}
            onChange={(e) => setConsentAccepted(e.target.checked)}
            className="mt-0.5 size-4 rounded border-white/20 bg-[#040814]"
          />
          <span>
            I confirm the accuracy of my participant details and agree to the{" "}
            <Link href="/privacy" className="text-cyan-400 underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms" className="text-cyan-400 underline">
              Terms &amp; Conditions
            </Link>{" "}
            of TECHITHON&apos;27, Atharva University.
          </span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-300"
          >
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting || Boolean(alreadyRegisteredForSelected)}
          className="h-12 w-full rounded-xl bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 text-sm font-semibold text-white shadow-xl shadow-cyan-500/20 cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <ShieldCheck className="mr-2 size-4" />
          )}
          {submitting
            ? "Generating Registration ID..."
            : "Complete Event Registration"}
        </Button>
      </div>
    </form>
  );
}
