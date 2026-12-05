import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type AppRole = "super_admin" | "event_admin" | "results_manager" | "participant";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ParticipantRow = Database["public"]["Tables"]["participants"]["Row"];

export interface UserContext {
  userId: string;
  email: string;
  profile: ProfileRow | null;
  participant: ParticipantRow | null;
  roles: AppRole[];
  isAdmin: boolean;
}

export async function getCurrentUserContext(): Promise<UserContext | null> {
  const supabase = await createClient();
  const { data: claimsData, error } = await supabase.auth.getClaims();

  if (error || !claimsData?.claims?.sub) {
    return null;
  }

  const userId = claimsData.claims.sub;
  const email = (claimsData.claims.email as string | undefined) ?? "";

  const [profileRes, rolesRes, participantRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("participants").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  const roles = (rolesRes.data ?? []).map((r) => r.role as AppRole);
  const isAdmin = roles.some((r) =>
    ["super_admin", "event_admin", "results_manager"].includes(r)
  );

  return {
    userId,
    email: profileRes.data?.email || email,
    profile: profileRes.data ?? null,
    participant: participantRes.data ?? null,
    roles,
    isAdmin,
  };
}

export async function requireUserContext(nextPath = "/dashboard"): Promise<UserContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return ctx;
}

export async function requireAdminContext(
  allowedRoles: AppRole[] = ["super_admin", "event_admin", "results_manager"]
): Promise<UserContext> {
  const ctx = await requireUserContext("/admin");
  const authorized = ctx.roles.some((r) => allowedRoles.includes(r));
  if (!authorized) {
    redirect("/dashboard?error=unauthorized");
  }
  return ctx;
}
