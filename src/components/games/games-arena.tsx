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
                  ? "glass-panel border-cyan-400/50 bg-cyan-500/10"
                  : "border-white/10 bg-[#071024]/70 hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="inline-flex items-center gap-2 font-heading text-base font-bold text-white">
                  <Icon className="size-4 text-cyan-400" />
                  {game.title}
                </span>
                <Badge
                  variant="outline"
                  className="border-cyan-500/30 text-cyan-300 font-mono text-[10px]"
                >
                  {game.max_points} pts
                </Badge>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">{game.description}</p>
            </button>
          );
        })}
      </div>

      {/* Play Arena */}
      <div className="lg:col-span-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          {selectedGame && !attempt && !result && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge className="border border-violet-400/40 bg-violet-500/15 text-violet-200 uppercase font-mono text-xs">
                  {selectedGame.game_type} challenge
                </Badge>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyan-300">
                  <Clock className="size-3.5" />
                  Server Timer: {selectedGame.time_limit_seconds}s · Max {selectedGame.max_points} pts
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
                  {selectedGame.title}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedGame.description}
                </p>
              </div>

              {selectedGame.game_type === "memory" && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-400">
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
                            ? "border-cyan-400 bg-cyan-500/15 text-cyan-200"
                            : "border-white/15 text-slate-400"
                        }`}
                      >
                        {lvl === 6 ? "Easy (6 pairs)" : lvl === 8 ? "Medium (8 pairs)" : "Hard (10 pairs)"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-[#040814]/80 p-4 text-xs text-slate-400 flex items-start gap-2.5">
                <ShieldCheck className="size-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Answers and timers are validated server-side in PostgreSQL. No client-side
                  score manipulation is possible.
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200"
                >
                  {error}
                </div>
              )}

              {isAuthenticated ? (
                <Button
                  type="button"
                  onClick={() => startGame(selectedGame.slug)}
                  disabled={loading}
                  className="h-12 px-7 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold cursor-pointer"
                >
                  <Play className="mr-2 size-4" />
                  {loading ? "Starting Server Session..." : "Start Ranked Attempt"}
                </Button>
              ) : (
                <Link
                  href="/login?next=/games"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 text-sm font-semibold text-white"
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
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
                    Active Ranked Session
                  </p>
                  <h2 className="font-heading text-xl font-bold text-white">
                    {selectedGame?.title}
                  </h2>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm font-bold ${
                    secondsLeft <= 20
                      ? "border-red-500/50 bg-red-500/15 text-red-300"
                      : "border-cyan-500/40 bg-cyan-500/10 text-cyan-300"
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
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Question {questionIndex + 1} of {attempt.questions.length}
                    </span>
                    <Badge
                      variant="outline"
                      className="border-white/15 text-slate-300 uppercase font-mono text-[10px]"
                    >
                      {currentQuestion.difficulty} · {currentQuestion.points} pts
                    </Badge>
                  </div>

                  <h3 className="font-heading text-lg font-semibold text-white leading-snug">
                    {currentQuestion.prompt}
                  </h3>

                  {currentQuestion.starter_code && (
                    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#030611] p-4 font-mono text-xs text-cyan-200 leading-relaxed">
                      <code>{currentQuestion.starter_code}</code>
                    </pre>
                  )}

                  {currentQuestion.sample_cases?.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#040814]/70 p-3 text-xs text-slate-300">
                      <span className="font-mono text-cyan-400">Sample: </span>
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
                              ? "border-cyan-400 bg-cyan-500/15 text-white font-medium"
                              : "border-white/15 bg-[#040814]/70 text-slate-300 hover:border-white/30"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {/* Question Navigator & Submit */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div className="flex gap-1.5">
                      {attempt.questions.map((q, idx) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setQuestionIndex(idx)}
                          className={`size-8 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                            idx === questionIndex
                              ? "bg-cyan-500 text-slate-950"
                              : answers[q.id]
                                ? "bg-blue-600/30 text-cyan-200 border border-cyan-500/40"
                                : "bg-slate-900 text-slate-400 border border-white/10"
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
                          className="border-white/15 text-slate-200 cursor-pointer"
                        >
                          Next Question
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        disabled={submitting}
                        onClick={() => submitAttempt()}
                        className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold cursor-pointer"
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
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Moves: <strong className="font-mono text-cyan-300">{moves}</strong></span>
                    <span>
                      Matched:{" "}
                      <strong className="font-mono text-emerald-300">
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
                            ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                            : card.flipped
                              ? "border-cyan-400 bg-cyan-500/20 text-white"
                              : "border-white/15 bg-[#040814] text-slate-600 hover:border-cyan-400/40"
                        }`}
                      >
                        {card.flipped || card.matched ? card.symbol : "?"}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                  {error}
                </div>
              )}
            </div>
          )}

          {/* Result Screen */}
          {result && (
            <div className="space-y-6 text-center py-4">
              <div className="mx-auto inline-flex size-16 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                <Trophy className="size-8" />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                  Server-Verified Score
                </p>
                <h2 className="font-heading text-3xl font-bold text-white">
                  {result.score} / {result.max_score} Points
                </h2>
                <p className="text-sm text-slate-400">
                  Completed in {result.duration_seconds}s · Overall Leaderboard Points:{" "}
                  <strong className="font-mono text-cyan-300">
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
                  className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white cursor-pointer"
                >
                  <RotateCcw className="mr-2 size-4" />
                  Play Again
                </Button>
                <Link
                  href="/leaderboard"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-slate-900/70 px-4 text-xs font-semibold text-slate-200 hover:border-cyan-400/40"
                >
                  <CheckCircle2 className="size-4 text-cyan-400" />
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
