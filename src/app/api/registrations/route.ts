import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { registrationSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import {
  buildRegistrationEmailHtml,
  sendTransactionalNotification,
} from "@/lib/services/email";
import type { Json } from "@/types/database";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

    if (claimsError || !claimsData?.claims?.sub) {
      return NextResponse.json(
        { error: "Authentication required. Please sign in with Google." },
        { status: 401 }
      );
    }

    const userId = claimsData.claims.sub;
    const rate = checkRateLimit(`register:${userId}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration fields" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Fetch event title for confirmation email
    const { data: eventRow } = await supabase
      .from("events")
      .select("title")
      .eq("id", input.eventId)
      .maybeSingle();

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "register_for_event",
      {
        p_event_id: input.eventId,
        p_full_name: input.fullName,
        p_email: input.email,
        p_mobile: input.mobile,
        p_college: input.college,
        p_department: input.department,
        p_academic_year: input.academicYear,
        p_city: input.city,
        p_participation_type: input.participationType,
        p_team_name: input.teamName ?? undefined,
        p_team_members: (input.teamMembers ?? []) as unknown as Json,
        p_custom_answers: (input.customAnswers ?? {}) as unknown as Json,
      }
    );

    if (rpcError) {
      return NextResponse.json({ error: rpcError.message }, { status: 400 });
    }

    const result = rpcResult as {
      registration_id: string;
      participant_id: string;
      registration_code: string;
      qr_token: string;
      status: string;
      team_code: string | null;
    };

    const eventTitle = eventRow?.title ?? "TECHITHON'27 Event";

    // Send confirmation email & log notification
    await sendTransactionalNotification({
      userId,
      to: input.email,
      type: "registration_confirmation",
      subject: `TECHITHON'27 Registration Received — ${result.registration_code}`,
      html: buildRegistrationEmailHtml({
        fullName: input.fullName,
        registrationCode: result.registration_code,
        eventTitle,
        participationType: input.participationType,
        teamName: input.teamName,
        status: result.status,
      }),
      plainText: `Hello ${input.fullName}, your registration for ${eventTitle} is recorded. Unique Registration ID: ${result.registration_code}. Status: ${result.status}.`,
    });

    return NextResponse.json({
      success: true,
      registration: {
        ...result,
        event_title: eventTitle,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process registration request" },
      { status: 500 }
    );
  }
}
