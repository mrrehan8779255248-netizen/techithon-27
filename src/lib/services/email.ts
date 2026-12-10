import { Resend } from "resend";

interface SendNotificationEmailParams {
  to: string;
  subject: string;
  html: string;
  plainText: string;
}

export async function sendTransactionalNotification(
  params: SendNotificationEmailParams
) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress =
    process.env.EMAIL_FROM || "TECHITHON'27 <onboarding@resend.dev>";

  if (!apiKey || apiKey.trim().length === 0) {
    return {
      status: "skipped" as const,
      providerId: null,
      errorMessage: "RESEND_API_KEY not configured",
    };
  }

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
      return {
        status: "failed" as const,
        providerId: null,
        errorMessage: result.error.message,
      };
    }

    return {
      status: "sent" as const,
      providerId: result.data?.id ?? null,
      errorMessage: null,
    };
  } catch (err) {
    return {
      status: "failed" as const,
      providerId: null,
      errorMessage: err instanceof Error ? err.message : "Unknown email delivery error",
    };
  }
}

export function buildRegistrationEmailHtml(input: {
  fullName: string;
  registrationCode: string;
  eventRegistrationCode: string;
  eventTitle: string;
  participationType: string;
  teamName?: string | null;
  status: string;
}) {
  return `
    <div style="font-family: Arial, sans-serif; background: #F8FAFC; color: #172554; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 10px; padding: 28px;">
        <p style="color: #2563EB; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; margin: 0 0 8px;">TECHITHON'27 · ATHARVA UNIVERSITY, MUMBAI</p>
        <h1 style="margin: 0 0 16px; font-size: 22px; color: #172554;">Registration Recorded</h1>
        <p style="color: #475569; line-height: 1.6;">Hello <strong>${escapeHtml(input.fullName)}</strong>,</p>
        <p style="color: #475569; line-height: 1.6;">Your registration for <strong>${escapeHtml(input.eventTitle)}</strong> has been recorded.</p>
        <div style="background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <p style="margin: 0 0 4px; font-size: 11px; color: #64748B;">PARTICIPANT ID / EVENT REGISTRATION ID</p>
          <p style="margin: 0; font-size: 18px; font-weight: bold; color: #172554; font-family: monospace;">${escapeHtml(input.registrationCode)} · ${escapeHtml(input.eventRegistrationCode)}</p>
        </div>
        <p style="color: #475569; font-size: 14px; margin: 6px 0;">Participation Type: <strong>${escapeHtml(input.participationType)}</strong>${input.teamName ? ` (${escapeHtml(input.teamName)})` : ""}</p>
        <p style="color: #475569; font-size: 14px; margin: 6px 0;">Current Status: <strong style="text-transform: uppercase;">${escapeHtml(input.status)}</strong></p>
        <p style="color: #64748B; font-size: 13px; margin-top: 20px;">Visit your Participant Dashboard to download your PDF confirmation pass and view your QR check-in code.</p>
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
