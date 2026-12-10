import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { adminRegistrationStatusSchema } from "@/lib/validations/schemas";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("registrations")
    .select(
      `
      id, event_slug, event_title, event_registration_code,
      participation_type, team_name, team_code, status, checked_in_at, created_at,
      participant:participants(registration_code, full_name, email, mobile, college, department, academic_year, city)
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const format = request.nextUrl.searchParams.get("format");
  if (format === "csv") {
    const header = [
      "Participant ID",
      "Event Registration ID",
      "Full Name",
      "Email",
      "Mobile",
      "College",
      "Department",
      "Year",
      "City",
      "Event",
      "Type",
      "Team",
      "Status",
      "Checked In",
      "Registered At",
    ].join(",");

    const lines = (data ?? []).map((r) => {
      const p = r.participant as unknown as Record<string, string>;
      return [
        p?.registration_code,
        r.event_registration_code,
        p?.full_name,
        p?.email,
        p?.mobile,
        p?.college,
        p?.department,
        p?.academic_year,
        p?.city,
        r.event_title,
        r.participation_type,
        r.team_name ? `${r.team_name} (${r.team_code})` : "",
        r.status,
        r.checked_in_at ?? "",
        r.created_at,
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    return new NextResponse([header, ...lines].join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="techithon27-registrations.csv"',
      },
    });
  }

  return NextResponse.json({ registrations: data ?? [] });
}

export async function PATCH(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = adminRegistrationStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid status update" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_update_registration_status", {
    p_registration_id: parsed.data.registrationId,
    p_status: parsed.data.status,
    p_notes: parsed.data.notes ?? undefined,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return NextResponse.json({ result: data });
}
