import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { eventUpsertSchema } from "@/lib/validations/schemas";
import type { Database } from "@/types/database";

export async function POST(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = eventUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event fields" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const supabase = await createClient();
  const prizeDetails: Record<string, string> = {};
  if (d.prizeFirst) prizeDetails.first = d.prizeFirst;
  if (d.prizeSecond) prizeDetails.second = d.prizeSecond;
  if (d.prizeThird) prizeDetails.third = d.prizeThird;

  const payload = {
    category_id: d.categoryId,
    slug: d.slug,
    title: d.title,
    short_description: d.shortDescription,
    description: d.description,
    rules: d.rules,
    eligibility: d.eligibility,
    banner_url: d.bannerUrl || "/images/events/coding.svg",
    participation_mode: d.participationMode,
    min_team_size: d.minTeamSize,
    max_team_size: d.maxTeamSize,
    event_date: d.eventDate,
    start_time: d.startTime,
    end_time: d.endTime,
    venue: d.venue,
    registration_deadline: new Date(d.registrationDeadline).toISOString(),
    capacity: d.capacity,
    is_registration_open: d.isRegistrationOpen,
    is_featured: d.isFeatured,
    is_archived: d.isArchived ?? false,
    organizing_department: d.organizingDepartment,
    contact_person: d.contactPerson,
    contact_email: d.contactEmail || null,
    prize_details: prizeDetails,
  };

  const { data, error } = d.id
    ? await supabase.from("events").update(payload).eq("id", d.id).select().single()
    : await supabase.from("events").insert(payload).select().single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${d.slug}`);
  revalidatePath("/admin");

  return NextResponse.json({ event: data });
}

export async function PATCH(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    id?: string;
    isRegistrationOpen?: boolean;
    isArchived?: boolean;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Event ID required" }, { status: 400 });
  }

  const supabase = await createClient();
  const updates: Database["public"]["Tables"]["events"]["Update"] = {};
  if (typeof body.isRegistrationOpen === "boolean") {
    updates.is_registration_open = body.isRegistrationOpen;
  }
  if (typeof body.isArchived === "boolean") {
    updates.is_archived = body.isArchived;
  }

  const { data, error } = await supabase
    .from("events")
    .update(updates)
    .eq("id", body.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/admin");

  return NextResponse.json({ event: data });
}
