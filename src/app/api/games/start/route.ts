import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

    if (claimsError || !claimsData?.claims?.sub) {
      return NextResponse.json(
        { error: "Sign in with Google to play ranked games" },
        { status: 401 }
      );
    }

    const userId = claimsData.claims.sub;
    const rate = checkRateLimit(`game-start:${userId}`, 15, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many game starts. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = (await request.json()) as { gameSlug?: string };
    if (!body.gameSlug || typeof body.gameSlug !== "string") {
      return NextResponse.json({ error: "gameSlug is required" }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("start_game_attempt", {
      p_game_slug: body.gameSlug,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ attempt: data });
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize game attempt" },
      { status: 500 }
    );
  }
}
