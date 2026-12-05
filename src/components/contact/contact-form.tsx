"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: json.error || "Failed to send message." });
      } else {
        setStatus({ type: "success", text: json.message });
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="minimal-card rounded-lg bg-[#FFFFFF] p-6 sm:p-8 space-y-5"
    >
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="text-[#172554]">
            Your Name
          </Label>
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            enterKeyHint="next"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="h-10 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email" className="text-[#172554]">
            Email Address
          </Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            autoCapitalize="none"
            enterKeyHint="next"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@college.edu"
            className="h-10 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-subject" className="text-[#172554]">
          Subject
        </Label>
        <Input
          id="contact-subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Event inquiry, sponsorship, or technical query"
          className="h-10 bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact-message" className="text-[#172554]">
          Message
        </Label>
        <Textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can the TECHITHON'27 organizing team assist you?"
          className="bg-[#FFFFFF] border-[#CBD5E1] text-[#172554]"
        />
      </div>

      {status && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-md border p-3.5 text-xs ${
            status.type === "success"
              ? "border-[#CBD5E1] bg-[#F8FAFC] text-[#172554]"
              : "border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]"
          }`}
        >
          {status.type === "success" && (
            <CheckCircle2 className="size-4 shrink-0 text-[#172554]" aria-hidden="true" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="h-11 w-full rounded-md bg-[#172554] text-[#FFFFFF] font-semibold hover:bg-[#172554]/90 cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="mr-2 size-4" aria-hidden="true" />
        )}
        {submitting ? "Sending Inquiry..." : "Send Message"}
      </Button>
    </form>
  );
}
