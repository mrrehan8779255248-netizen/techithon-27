import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export interface GameAttemptCookiePayload {
  attemptId: string;
  userId: string;
  gameSlug: string;
  startedAt: number;
  expiresAt: number;
  questionIds: string[];
}

function getGameSecret(): string {
  return (
    process.env.GOOGLE_CLIENT_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "techithon-27-game-secret"
  );
}

export function signAttemptToken(payload: GameAttemptCookiePayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getGameSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAttemptToken(token: string | undefined): GameAttemptCookiePayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expected = createHmac("sha256", getGameSecret()).update(encoded).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as GameAttemptCookiePayload;
  } catch {
    return null;
  }
}

export interface ServerGameQuestion {
  id: string;
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  question_type: string;
  options: string[];
  starter_code: string | null;
  sample_cases: { input: string; output: string }[];
  points: number;
  correct_answer: string;
}

export const SERVER_GAME_QUESTIONS: Record<string, ServerGameQuestion[]> = {
  "tech-quiz": [
    {
      id: "qz-1",
      difficulty: "easy",
      prompt:
        "Which HTTP status code indicates that a request succeeded and a new resource was created?",
      question_type: "mcq",
      options: ["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"],
      starter_code: null,
      sample_cases: [],
      points: 20,
      correct_answer: "201 Created",
    },
    {
      id: "qz-2",
      difficulty: "medium",
      prompt:
        "In OAuth 2.0 Authorization Code Flow, what does PKCE primarily protect against?",
      question_type: "mcq",
      options: [
        "SQL injection on token tables",
        "Authorization code interception attacks",
        "DNS cache poisoning",
        "Cross-site stylesheet injection",
      ],
      starter_code: null,
      sample_cases: [],
      points: 20,
      correct_answer: "Authorization code interception attacks",
    },
    {
      id: "qz-3",
      difficulty: "medium",
      prompt:
        "What is the average-case time complexity of looking up a key in a well-distributed hash table?",
      question_type: "mcq",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      starter_code: null,
      sample_cases: [],
      points: 20,
      correct_answer: "O(1)",
    },
    {
      id: "qz-4",
      difficulty: "hard",
      prompt:
        "In PostgreSQL, which security mechanism enforces row-by-row access control inside the database engine?",
      question_type: "mcq",
      options: [
        "Foreign Key Constraints",
        "Row Level Security (RLS)",
        "Materialized Views",
        "Write-Ahead Logging",
      ],
      starter_code: null,
      sample_cases: [],
      points: 20,
      correct_answer: "Row Level Security (RLS)",
    },
    {
      id: "qz-5",
      difficulty: "easy",
      prompt:
        "Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?",
      question_type: "mcq",
      options: ["Queue", "Stack", "Min-Heap", "B-Tree"],
      starter_code: null,
      sample_cases: [],
      points: 20,
      correct_answer: "Stack",
    },
  ],
  "coding-challenge": [
    {
      id: "cd-1",
      difficulty: "easy",
      prompt:
        "Trace the exact stdout output for input nums = [2, 7, 11, 15], target = 9.",
      question_type: "coding",
      options: ["0,1", "1,2", "0,2", "2,3"],
      starter_code:
        "function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return `${map.get(need)},${i}`;\n    map.set(nums[i], i);\n  }\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));",
      sample_cases: [{ input: "nums = [2,7,11,15], target = 9", output: "0,1" }],
      points: 50,
      correct_answer: "0,1",
    },
    {
      id: "cd-2",
      difficulty: "medium",
      prompt: "What does the following recursion return for compute(5)?",
      question_type: "coding",
      options: ["15", "16", "25", "32"],
      starter_code:
        "function compute(n) {\n  if (n <= 0) return 1;\n  return compute(n - 1) + n;\n}\nconsole.log(compute(5));",
      sample_cases: [{ input: "n = 5", output: "16" }],
      points: 50,
      correct_answer: "16",
    },
    {
      id: "cd-3",
      difficulty: "hard",
      prompt: "What integer is printed by bitMystery(13)?",
      question_type: "coding",
      options: ["2", "3", "4", "5"],
      starter_code:
        "function bitMystery(n) {\n  let c = 0;\n  while (n > 0) {\n    n &= (n - 1);\n    c++;\n  }\n  return c;\n}\nconsole.log(bitMystery(13));",
      sample_cases: [{ input: "n = 13 (1101 binary)", output: "3" }],
      points: 50,
      correct_answer: "3",
    },
  ],
  "puzzle-challenge": [
    {
      id: "pz-1",
      difficulty: "easy",
      prompt: "What is the decimal value of the binary number 101101?",
      question_type: "logic",
      options: ["41", "45", "47", "53"],
      starter_code: null,
      sample_cases: [],
      points: 40,
      correct_answer: "45",
    },
    {
      id: "pz-2",
      difficulty: "medium",
      prompt: "Find the next number in the sequence: 2, 6, 12, 20, 30, ?",
      question_type: "logic",
      options: ["38", "40", "42", "44"],
      starter_code: null,
      sample_cases: [],
      points: 40,
      correct_answer: "42",
    },
    {
      id: "pz-3",
      difficulty: "hard",
      prompt:
        "In a 3-bit XOR cipher, if plaintext is 101 and key is 011, what is the ciphertext?",
      question_type: "logic",
      options: ["110", "111", "010", "001"],
      starter_code: null,
      sample_cases: [],
      points: 40,
      correct_answer: "110",
    },
  ],
  "daily-challenge": [
    {
      id: "dy-1",
      difficulty: "medium",
      prompt:
        "Which PostgreSQL index type is optimized for indexing JSONB keys and containment queries (@>)?",
      question_type: "daily",
      options: ["B-Tree", "GIN (Generalized Inverted Index)", "Hash", "BRIN"],
      starter_code: null,
      sample_cases: [],
      points: 50,
      correct_answer: "GIN (Generalized Inverted Index)",
    },
  ],
};
