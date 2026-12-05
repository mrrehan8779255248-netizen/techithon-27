import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

export async function POST(request: NextRequest) {
  const ctx = await getCurrentUserContext();
  if (!ctx || !ctx.roles.some((r) => ["super_admin", "event_admin"].includes(r))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json()) as {
    gameId?: string;
    prompt?: string;
    questionType?: string;
    difficulty?: string;
    options?: string[];
    correctAnswer?: string;
    points?: number;
    explanation?: string;
  };

  if (
    !body.gameId ||
    !body.prompt ||
    !body.questionType ||
    !body.correctAnswer ||
    !Array.isArray(body.options)
  ) {
    return NextResponse.json(
      { error: "gameId, prompt, questionType, options, and correctAnswer are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_upsert_game_question", {
    p_game_id: body.gameId,
    p_prompt: body.prompt,
    p_question_type: body.questionType,
    p_difficulty: body.difficulty || "medium",
    p_options: body.options as unknown as Json,
    p_correct_answer: body.correctAnswer,
    p_points: body.points || 20,
    p_explanation: body.explanation || undefined,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ questionId: data });
}
