import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { qrCheckinSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    let rawToken: string = String(body.qrToken ?? "").trim();

    // Allow scanning raw JSON payload { v: 1, ref: "<uuid>" } or bare UUID
    if (rawToken.startsWith("{")) {
      try {
        const decoded = JSON.parse(rawToken) as { ref?: string };
        if (decoded.ref) rawToken = decoded.ref;
      } catch {
        // Keep rawToken as-is for Zod rejection
      }
    }

    const parsed = qrCheckinSchema.safeParse({ qrToken: rawToken });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid QR verification token" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase.rpc("staff_checkin_qr", {
      p_qr_token: parsed.data.qrToken,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ checkin: data });
  } catch {
    return NextResponse.json({ error: "Check-in failed" }, { status: 400 });
  }
}
