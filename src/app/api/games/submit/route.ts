import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gameSubmitSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import type { Json } from "@/types/database";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

    if (claimsError || !claimsData?.claims?.sub) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const userId = claimsData.claims.sub;
    const rate = checkRateLimit(`game-submit:${userId}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded for game submissions" },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = gameSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission payload" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc("submit_game_attempt", {
      p_attempt_id: parsed.data.attemptId,
      p_answers: parsed.data.answers as unknown as Json,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/leaderboard");
    revalidatePath("/");

    return NextResponse.json({ result: data });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify and score submission" },
      { status: 500 }
    );
  }
}
