import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { registrationSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { FESTIVAL_EVENTS } from "@/config/festival";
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
    const eventDef = FESTIVAL_EVENTS.find((e) => e.slug === input.eventSlug);
    if (!eventDef || !eventDef.is_registration_open) {
      return NextResponse.json(
        { error: "Selected event is unavailable or registration is closed." },
        { status: 400 }
      );
    }

    if (eventDef.participation_mode === "individual" && input.participationType !== "individual") {
      return NextResponse.json(
        { error: "This event only permits individual participation." },
        { status: 400 }
      );
    }
    if (eventDef.participation_mode === "team" && input.participationType !== "team") {
      return NextResponse.json(
        { error: "This event only permits team participation." },
        { status: 400 }
      );
    }

    if (input.participationType === "team") {
      const totalSize = 1 + (input.teamMembers?.length ?? 0);
      if (totalSize < eventDef.min_team_size || totalSize > eventDef.max_team_size) {
        return NextResponse.json(
          {
            error: `Team size must be between ${eventDef.min_team_size} and ${eventDef.max_team_size} members (including you).`,
          },
          { status: 400 }
        );
      }
    }

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "register_for_event",
      {
        p_event_slug: eventDef.slug,
        p_event_title: eventDef.title,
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
        p_capacity: eventDef.capacity,
      }
    );

    if (rpcError) {
      return NextResponse.json({ error: rpcError.message }, { status: 400 });
    }

    const result = rpcResult as {
      registration_id: string;
      participant_id: string;
      registration_code: string;
      event_registration_code: string;
      qr_token: string;
      status: string;
      team_code: string | null;
    };

    await sendTransactionalNotification({
      to: input.email,
      subject: `TECHITHON'27 Registration Received — ${result.event_registration_code}`,
      html: buildRegistrationEmailHtml({
        fullName: input.fullName,
        registrationCode: result.registration_code,
        eventRegistrationCode: result.event_registration_code,
        eventTitle: eventDef.title,
        participationType: input.participationType,
        teamName: input.teamName,
        status: result.status,
      }),
      plainText: `Hello ${input.fullName}, your registration for ${eventDef.title} is recorded. Participant ID: ${result.registration_code} | Registration ID: ${result.event_registration_code}. Status: ${result.status}.`,
    });

    return NextResponse.json({
      registration: {
        ...result,
        event_title: eventDef.title,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process registration request" },
      { status: 500 }
    );
  }
}
