import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";

interface SendNotificationEmailParams {
  userId?: string | null;
  to: string;
  type:
    | "registration_confirmation"
    | "registration_status"
    | "winner_announcement"
    | "announcement";
  subject: string;
  html: string;
  plainText: string;
}

export async function sendTransactionalNotification(params: SendNotificationEmailParams) {
  const supabase = await createClient();
  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.EMAIL_FROM || "TECHITHON'27 <onboarding@resend.dev>";

  let status: "sent" | "failed" | "skipped" = "skipped";
  let providerId: string | null = null;
  let errorMessage: string | null = null;

  if (apiKey && apiKey.trim().length > 0) {
    try {
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from: fromAddress,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.plainText,
      });

      if (result.error) {
        status = "failed";
        errorMessage = result.error.message;
      } else {
        status = "sent";
        providerId = result.data?.id ?? null;
      }
    } catch (err) {
      status = "failed";
      errorMessage = err instanceof Error ? err.message : "Unknown email delivery error";
    }
  } else {
    status = "skipped";
    errorMessage = "RESEND_API_KEY not configured; logged in notifications table.";
  }

  await supabase.from("notifications").insert({
    user_id: params.userId ?? null,
    recipient_email: params.to,
    type: params.type,
    subject: params.subject,
    body: params.plainText,
    status,
    provider_id: providerId,
    error_message: errorMessage,
  });

  return { status, providerId, errorMessage };
}

export function buildRegistrationEmailHtml(input: {
  fullName: string;
  registrationCode: string;
  eventTitle: string;
  participationType: string;
  teamName?: string | null;
  status: string;
}) {
  return `
    <div style="font-family: Arial, sans-serif; background: #060b19; color: #f8fafc; padding: 32px; border-radius: 12px;">
      <div style="max-width: 560px; margin: 0 auto; background: #0c1428; border: 1px solid #1e3a8a; border-radius: 12px; padding: 28px;">
        <p style="color: #22d3ee; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; margin: 0 0 8px;">TECHITHON'27 · ATHARVA UNIVERSITY, MUMBAI</p>
        <h1 style="margin: 0 0 16px; font-size: 22px; color: #ffffff;">Registration Received</h1>
        <p style="color: #cbd5e1; line-height: 1.6;">Hello <strong>${escapeHtml(input.fullName)}</strong>,</p>
        <p style="color: #cbd5e1; line-height: 1.6;">Your registration for <strong>${escapeHtml(input.eventTitle)}</strong> has been recorded.</p>
        <div style="background: #060b19; border: 1px solid #0ea5e9; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <p style="margin: 0 0 6px; font-size: 12px; color: #94a3b8;">UNIQUE REGISTRATION ID</p>
          <p style="margin: 0; font-size: 22px; font-weight: bold; color: #22d3ee; font-family: monospace;">${escapeHtml(input.registrationCode)}</p>
        </div>
        <p style="color: #cbd5e1; font-size: 14px; margin: 6px 0;">Participation Type: <strong>${escapeHtml(input.participationType)}</strong>${input.teamName ? ` (${escapeHtml(input.teamName)})` : ""}</p>
        <p style="color: #cbd5e1; font-size: 14px; margin: 6px 0;">Current Status: <strong style="text-transform: uppercase;">${escapeHtml(input.status)}</strong></p>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 20px;">Visit your Participant Dashboard to download your PDF confirmation pass and view your QR check-in reference.</p>
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
