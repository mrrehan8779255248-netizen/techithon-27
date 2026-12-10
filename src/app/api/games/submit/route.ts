import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { gameSubmitSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { FESTIVAL_GAMES } from "@/config/festival";
import {
  SERVER_GAME_QUESTIONS,
  verifyAttemptToken,
} from "@/lib/server/game-catalog";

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

    const token = verifyAttemptToken(request.cookies.get("t27_game_attempt")?.value);
    if (!token || token.userId !== userId || token.attemptId !== parsed.data.attemptId) {
      return NextResponse.json(
        { error: "Invalid or expired game attempt session" },
        { status: 400 }
      );
    }

    const now = Date.now();
    if (now > token.expiresAt + 5000) {
      return NextResponse.json(
        { error: "Server timer expired for this attempt" },
        { status: 400 }
      );
    }

    const game = FESTIVAL_GAMES.find((g) => g.slug === token.gameSlug);
    if (!game) {
      return NextResponse.json({ error: "Game unavailable" }, { status: 400 });
    }

    let score = 0;
    let maxScore = game.max_points;
    const durationSeconds = Math.max(1, Math.round((now - token.startedAt) / 1000));

    if (game.game_type === "memory") {
      const pairs = Number(parsed.data.answers.pairs_matched ?? 8);
      const moves = Number(parsed.data.answers.moves ?? 99);
      if (pairs >= 6 && moves >= pairs) {
        const efficiencyPenalty = Math.max(0, (moves - pairs) * 3);
        score = Math.max(20, Math.min(game.max_points, game.max_points - efficiencyPenalty));
      }
    } else {
      const pool = SERVER_GAME_QUESTIONS[game.slug] ?? [];
      maxScore = pool.reduce((sum, q) => sum + q.points, 0) || game.max_points;
      for (const q of pool) {
        if (parsed.data.answers[q.id] === q.correct_answer) {
          score += q.points;
        }
      }
    }

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "record_user_game_score",
      {
        p_game_slug: game.slug,
        p_game_title: game.title,
        p_game_type: game.game_type,
        p_score: score,
      }
    );

    if (rpcError) {
      return NextResponse.json({ error: rpcError.message }, { status: 400 });
    }

    const overallPoints =
      (rpcResult as { overall_points?: number } | null)?.overall_points ?? score;

    revalidatePath("/leaderboard");
    revalidatePath("/");

    const res = NextResponse.json({
      result: {
        attempt_id: parsed.data.attemptId,
        score,
        max_score: maxScore,
        duration_seconds: durationSeconds,
        overall_points: overallPoints,
      },
    });
    res.cookies.delete("t27_game_attempt");
    return res;
  } catch {
    return NextResponse.json(
      { error: "Unable to verify and score submission" },
      { status: 500 }
    );
  }
}
