import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { winnerCreateSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "results_manager"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = winnerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid winner payload" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("winners")
    .insert({
      event_id: d.eventId,
      position: d.position,
      winner_display_name: d.winnerDisplayName,
      member_names: d.memberNames,
      prize_title: d.prizeTitle,
      announcement_text: d.announcementText || null,
      photo_url: d.photoUrl || null,
      status: d.status,
      published_at: d.status === "published" ? new Date().toISOString() : null,
      published_by: d.status === "published" ? ctx.userId : null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/winners");
  revalidatePath("/admin");
  return NextResponse.json({ winner: data });
}

export async function PATCH(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "results_manager"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { winnerId?: string; status?: string };
  if (!body.winnerId || !body.status) {
    return NextResponse.json({ error: "winnerId and status required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_set_winner_status", {
    p_winner_id: body.winnerId,
    p_status: body.status,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/winners");
  revalidatePath("/admin");
  return NextResponse.json({ result: data });
}
