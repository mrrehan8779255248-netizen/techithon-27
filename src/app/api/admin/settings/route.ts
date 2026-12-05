import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { sponsorSchema } from "@/lib/validations/schemas";
import type { Json } from "@/types/database";

export async function PUT(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as { key?: string; value?: NonNullable<Json> | null };
  if (!body.key || body.value === undefined || body.value === null) {
    return NextResponse.json({ error: "key and non-null value are required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .upsert({
      key: body.key,
      value: body.value,
      updated_by: ctx.userId,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ setting: data });
}

export async function POST(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  if (body.action === "add_sponsor") {
    const parsed = sponsorSchema.safeParse(body.sponsor);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid sponsor data" },
        { status: 400 }
      );
    }
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("sponsors")
      .insert({
        name: parsed.data.name,
        category: parsed.data.category,
        logo_url: parsed.data.logoUrl || "/images/sponsors/cloud.svg",
        website_url: parsed.data.websiteUrl || null,
        description: parsed.data.description || null,
        sort_order: parsed.data.sortOrder,
        is_active: true,
      })
      .select()
      .single();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json({ sponsor: data });
  }

  if (body.action === "add_category") {
    const name = String(body.name ?? "").trim();
    const slug = String(body.slug ?? name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Category name too short" }, { status: 400 });
    }
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("event_categories")
      .insert({ name, slug, description: String(body.description ?? "") })
      .select()
      .single();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    revalidatePath("/events");
    return NextResponse.json({ category: data });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
