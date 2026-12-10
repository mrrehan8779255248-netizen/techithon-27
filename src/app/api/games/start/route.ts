import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { FESTIVAL_GAMES } from "@/config/festival";
import {
  SERVER_GAME_QUESTIONS,
  signAttemptToken,
} from "@/lib/server/game-catalog";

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
    const game = FESTIVAL_GAMES.find((g) => g.slug === body.gameSlug);
    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 400 });
    }

    const pool = SERVER_GAME_QUESTIONS[game.slug] ?? [];
    const attemptId = randomUUID();
    const now = Date.now();
    const expiresAtMs = now + game.time_limit_seconds * 1000;

    const sanitizedQuestions = pool.map((q) => ({
      id: q.id,
      difficulty: q.difficulty,
      prompt: q.prompt,
      question_type: q.question_type,
      options: q.options,
      sample_cases: q.sample_cases,
      starter_code: q.starter_code,
      points: q.points,
    }));

    const signedCookie = signAttemptToken({
      attemptId,
      userId,
      gameSlug: game.slug,
      startedAt: now,
      expiresAt: expiresAtMs,
      questionIds: pool.map((q) => q.id),
    });

    const response = NextResponse.json({
      attempt: {
        attempt_id: attemptId,
        game_slug: game.slug,
        game_type: game.game_type,
        time_limit_seconds: game.time_limit_seconds,
        max_points: game.max_points,
        expires_at: new Date(expiresAtMs).toISOString(),
        questions: sanitizedQuestions,
      },
    });

    response.cookies.set("t27_game_attempt", signedCookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: game.time_limit_seconds + 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Failed to initialize game attempt" },
      { status: 500 }
    );
  }
}
