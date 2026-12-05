"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Brain,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Gamepad2,
  Lock,
  Play,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { GameRow } from "@/lib/services/festival-data";

interface AttemptQuestion {
  id: string;
  difficulty: string;
  prompt: string;
  question_type: string;
  options: string[];
  sample_cases: { input: string; output: string }[];
  starter_code: string | null;
  points: number;
}

interface ActiveAttempt {
  attempt_id: string;
  game_slug: string;
  game_type: "quiz" | "coding" | "memory" | "puzzle" | "daily";
  time_limit_seconds: number;
  max_points: number;
  expires_at: string;
  questions: AttemptQuestion[];
}

interface GameResult {
  attempt_id: string;
  score: number;
  max_score: number;
  duration_seconds: number;
  overall_points: number;
}

const MEMORY_SYMBOLS = [
  "CPU",
  "API",
  "SQL",
  "LLM",
  "PKCE",
  "WASM",
  "RUST",
  "K8S",
  "DNS",
  "TLS",
];

interface MemoryCard {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function buildMemoryDeck(pairs: number): MemoryCard[] {
  const chosen = MEMORY_SYMBOLS.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((symbol, idx) => ({
    id: idx,
    symbol,
    flipped: false,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const GAME_ICON: Record<string, typeof Gamepad2> = {
  quiz: Brain,
  coding: Code2,
  memory: Gamepad2,
  puzzle: Puzzle,
  daily: Flame,
};

export function GamesArena({
  games,
  isAuthenticated,
  initialSlug,
}: {
  games: GameRow[];
  isAuthenticated: boolean;
  initialSlug?: string;
}) {
  const [selectedSlug, setSelectedSlug] = useState(
    games.find((g) => g.slug === initialSlug)?.slug ?? games[0]?.slug ?? ""
  );
  const [attempt, setAttempt] = useState<ActiveAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);

  // Memory game state
  const [memoryDifficulty, setMemoryDifficulty] = useState<6 | 8 | 10>(8);
  const [cards, setCards] = useState<MemoryCard[]>(() => buildMemoryDeck(8));
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const selectedGame = useMemo(
    () => games.find((g) => g.slug === selectedSlug) ?? null,
    [games, selectedSlug]
  );

  // Countdown timer synced to server expires_at
  useEffect(() => {
    if (!attempt) return;
    const update = () => {
      const rem = Math.max(
        0,
        Math.floor((new Date(attempt.expires_at).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(rem);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [attempt]);

  async function startGame(slug: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswers({});
    setQuestionIndex(0);

    try {
      const res = await fetch("/api/games/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: slug }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not start game.");
      } else {
        const started = json.attempt as ActiveAttempt;
        setAttempt(started);
        if (started.game_type === "memory") {
          setCards(buildMemoryDeck(memoryDifficulty));
          setFlippedIds([]);
          setMoves(0);
        }
      }
    } catch {
      setError("Network error while starting game.");
    } finally {
      setLoading(false);
    }
  }

  async function submitAttempt(overrideAnswers?: Record<string, string | number>) {
    if (!attempt) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/games/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: attempt.attempt_id,
          answers: overrideAnswers ?? answers,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to submit score.");
      } else {
        setResult(json.result as GameResult);
        setAttempt(null);
      }
    } catch {
      setError("Network error while submitting answers.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCardClick(cardId: number) {
    if (!attempt || attempt.game_type !== "memory") return;
    if (flippedIds.length >= 2) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    const nextCards = cards.map((c) =>
      c.id === cardId ? { ...c, flipped: true } : c
    );
    const nextFlipped = [...flippedIds, cardId];
    setCards(nextCards);
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstId, secondId] = nextFlipped;
      const first = nextCards.find((c) => c.id === firstId)!;
      const second = nextCards.find((c) => c.id === secondId)!;

      if (first.symbol === second.symbol) {
        const updated = nextCards.map((c) =>
          c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
        );
        setCards(updated);
        setFlippedIds([]);

        if (updated.every((c) => c.matched)) {
          submitAttempt({
            pairs_matched: memoryDifficulty,
            moves: nextMoves,
          });
        }
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setFlippedIds([]);
        }, 650);
      }
    }
  }

  const currentQuestion = attempt?.questions[questionIndex] ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Game Selector Sidebar */}
      <div className="lg:col-span-4 space-y-3">
        {games.map((game) => {
          const Icon = GAME_ICON[game.game_type] ?? Gamepad2;
          const active = selectedSlug === game.slug;
          return (
            <button
              key={game.id}
              type="button"
              disabled={Boolean(attempt)}
              onClick={() => {
                setSelectedSlug(game.slug);
                setError(null);
                setResult(null);
              }}
              className={`w-full text-left rounded-xl p-4 transition border cursor-pointer disabled:opacity-60 ${
                active
                  ? "minimal-card bg-[#FFFFFF] border-[#172554] bg-[#F8FAFC]"
                  : "border-[#E5E7EB] bg-[#FFFFFF] hover:border-[#CBD5E1]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-2 font-heading text-base font-bold text-[#172554]">
                  <Icon className="size-4 text-[#172554]" />
                  {game.title}
                </span>
                <Badge
                  variant="outline"
                  className="border-[#CBD5E1] text-[#172554] font-mono text-[10px]"
                >
                  {game.max_points} pts
                </Badge>
              </div>
              <p className="text-xs text-[#64748B] line-clamp-2">{game.description}</p>
            </button>
          );
        })}
      </div>

      {/* Play Arena */}
      <div className="lg:col-span-8">
        <div className="minimal-card bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 space-y-6">
          {selectedGame && !attempt && !result && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge className="border border-[#CBD5E1] bg-[#F8FAFC] text-[#172554] uppercase font-mono text-xs">
                  {selectedGame.game_type} challenge
                </Badge>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#172554]">
                  <Clock className="size-3.5" />
                  Server Timer: {selectedGame.time_limit_seconds}s · Max {selectedGame.max_points} pts
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-2xl font-bold text-[#172554] sm:text-3xl">
                  {selectedGame.title}
                </h2>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {selectedGame.description}
                </p>
              </div>

              {selectedGame.game_type === "memory" && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#64748B]">
                    Select Difficulty Level:
                  </p>
                  <div className="flex gap-2">
                    {([6, 8, 10] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setMemoryDifficulty(lvl)}
                        className={`rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer ${
                          memoryDifficulty === lvl
                            ? "border-[#172554] bg-[#F8FAFC] text-[#172554]"
                            : "border-[#CBD5E1] text-[#64748B]"
                        }`}
                      >
                        {lvl === 6 ? "Easy (6 pairs)" : lvl === 8 ? "Medium (8 pairs)" : "Hard (10 pairs)"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-xs text-[#64748B] flex items-start gap-2.5">
                <ShieldCheck className="size-4 text-[#047857] shrink-0 mt-0.5" />
                <span>
                  Answers and timers are validated server-side in PostgreSQL. No client-side
                  score manipulation is possible.
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]"
                >
                  {error}
                </div>
              )}

              {isAuthenticated ? (
                <Button
                  type="button"
                  onClick={() => startGame(selectedGame.slug)}
                  disabled={loading}
                  className="h-12 px-7 rounded-xl bg-[#172554] text-white font-semibold cursor-pointer"
                >
                  <Play className="mr-2 size-4" />
                  {loading ? "Starting Server Session..." : "Start Ranked Attempt"}
                </Button>
              ) : (
                <Link
                  href="/login?next=/games"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#172554] px-6 text-sm font-semibold text-white"
                >
                  <Lock className="size-4" />
                  Sign in with Google to Play Ranked
                </Link>
              )}
            </div>
          )}

          {/* Active Attempt Header */}
          {attempt && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#172554]">
                    Active Ranked Session
                  </p>
                  <h2 className="font-heading text-xl font-bold text-[#172554]">
                    {selectedGame?.title}
                  </h2>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm font-bold ${
                    secondsLeft <= 20
                      ? "border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]"
                      : "border-[#172554] bg-[#F8FAFC] text-[#172554]"
                  }`}
                >
                  <Clock className="size-4" />
                  {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, "0")}
                </div>
              </div>

              {/* Quiz / Puzzle / Coding / Daily */}
              {attempt.game_type !== "memory" && currentQuestion && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>
                      Question {questionIndex + 1} of {attempt.questions.length}
                    </span>
                    <Badge
                      variant="outline"
                      className="border-[#CBD5E1] text-[#475569] uppercase font-mono text-[10px]"
                    >
                      {currentQuestion.difficulty} · {currentQuestion.points} pts
                    </Badge>
                  </div>

                  <h3 className="font-heading text-lg font-semibold text-[#172554] leading-snug">
                    {currentQuestion.prompt}
                  </h3>

                  {currentQuestion.starter_code && (
                    <pre className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 font-mono text-xs text-[#172554] leading-relaxed">
                      <code>{currentQuestion.starter_code}</code>
                    </pre>
                  )}

                  {currentQuestion.sample_cases?.length > 0 && (
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                      <span className="font-mono text-[#172554]">Sample: </span>
                      {currentQuestion.sample_cases[0].input}
                    </div>
                  )}

                  <div className="grid gap-2.5">
                    {currentQuestion.options.map((opt) => {
                      const picked = answers[currentQuestion.id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [currentQuestion.id]: opt,
                            }))
                          }
                          className={`w-full rounded-xl border p-3.5 text-left text-sm transition cursor-pointer ${
                            picked
                              ? "border-[#172554] bg-[#F8FAFC] text-[#172554] font-medium"
                              : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#94A3B8]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Question Navigator & Submit */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4">
                    <div className="flex gap-1.5">
                      {attempt.questions.map((q, idx) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setQuestionIndex(idx)}
                          className={`size-8 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                            idx === questionIndex
                              ? "bg-[#172554] text-[#FFFFFF]"
                              : answers[q.id]
                                ? "bg-[#F8FAFC] text-[#172554] border border-[#172554]"
                                : "bg-[#F8FAFC] text-[#64748B] border border-[#E5E7EB]"
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      {questionIndex < attempt.questions.length - 1 ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setQuestionIndex((i) => i + 1)}
                          className="border-[#CBD5E1] text-[#172554] cursor-pointer"
                        >
                          Next Question
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        disabled={submitting}
                        onClick={() => submitAttempt()}
                        className="bg-[#172554] text-white font-semibold cursor-pointer"
                      >
                        {submitting ? "Verifying..." : "Submit Answers"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Memory Matrix Board */}
              {attempt.game_type === "memory" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#475569]">
                    <span>Moves: <strong className="font-mono text-[#172554]">{moves}</strong></span>
                    <span>
                      Matched:{" "}
                      <strong className="font-mono text-[#047857]">
                        {cards.filter((c) => c.matched).length / 2} / {memoryDifficulty}
                      </strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-3 sm:grid-cols-4">
                    {cards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => handleCardClick(card.id)}
                        className={`aspect-square rounded-xl border font-mono text-sm font-bold transition-all cursor-pointer ${
                          card.matched
                            ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]"
                            : card.flipped
                              ? "border-[#172554] bg-[#F8FAFC] text-[#172554]"
                              : "border-[#CBD5E1] bg-[#FFFFFF] text-slate-600 hover:border-[#172554]"
                        }`}
                      >
                        {card.flipped || card.matched ? card.symbol : "?"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                  {error}
                </div>
              )}
            </div>
          )}

          {/* Result Screen */}
          {result && (
            <div className="space-y-6 text-center py-4">
              <div className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-[#ECFDF5] border border-[#6EE7B7] text-[#047857]">
                <Trophy className="size-8" />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-widest text-[#172554]">
                  Server-Verified Score
                </p>
                <h2 className="font-heading text-3xl font-bold text-[#172554]">
                  {result.score} / {result.max_score} Points
                </h2>
                <p className="text-sm text-[#64748B]">
                  Completed in {result.duration_seconds}s · Overall Leaderboard Points:{" "}
                  <strong className="font-mono text-[#172554]">
                    {result.overall_points}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    if (selectedGame) startGame(selectedGame.slug);
                  }}
                  className="bg-[#172554] text-white cursor-pointer"
                >
                  <RotateCcw className="mr-2 size-4" />
                  Play Again
                </Button>
                <Link
                  href="/leaderboard"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#172554] hover:border-[#172554]"
                >
                  <CheckCircle2 className="size-4 text-[#172554]" />
                  View Live Leaderboard
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
