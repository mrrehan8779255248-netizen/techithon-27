import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createPublicClient } from "@/lib/supabase/public";
import { contactInquirySchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 16);

    const rate = checkRateLimit(`contact:${ipHash}`, 5, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please wait a minute before trying again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry details" },
        { status: 400 }
      );
    }

    // Honeypot check (bots fill hidden `website` field)
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ success: true });
    }

    const supabase = createPublicClient();
    const { error } = await supabase.from("contact_inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      ip_hash: ipHash,
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save inquiry right now. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Inquiry received! Our organizing team will review it shortly.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
