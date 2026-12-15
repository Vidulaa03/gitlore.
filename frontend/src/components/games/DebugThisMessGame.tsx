"use client";

import { useEffect, useState } from "react";
import { Bug, Calendar, Play, RotateCcw, Timer, Trophy } from "lucide-react";
import { getTodayUtcDate, seededShuffle } from "@/lib/arcade-store";

interface DebugPuzzle {
  id: string;
  language: "JavaScript" | "Python" | "Java" | "C++";
  difficulty: "beginner" | "intermediate" | "advanced";
  title: string;
  lines: string[];
  bugLineIndex: number; // 0-based
  fixes: { label: string; isCorrect: boolean }[];
  explanation: string;
}

const DEBUG_PUZZLES: DebugPuzzle[] = [
  {
    id: "js-1",
    language: "JavaScript",
    difficulty: "beginner",
    title: "Off-by-one loop crash",
    lines: [
      "function sumArray(nums) {",
      "  let total = 0;",
      "  for (let i = 0; i <= nums.length; i++) {",
      "    total += nums[i];",
      "  }",
      "  return total;",
      "}",
    ],
    bugLineIndex: 2,
    fixes: [
      { label: "for (let i = 0; i < nums.length; i++) {", isCorrect: true },
      { label: "for (let i = 1; i <= nums.length; i++) {", isCorrect: false },
      { label: "let total = 1;", isCorrect: false },
    ],
    explanation: "Using `<= nums.length` reads `nums[nums.length]` (undefined), turning `total` into `NaN`.",
  },
  {
    id: "py-1",
    language: "Python",
    difficulty: "beginner",
    title: "Mutable default argument trap",
    lines: [
      "def add_tag(tag, tags=[]):",
      "    tags.append(tag)",
      "    return tags",
      "",
      "print(add_tag('dev'))",
      "print(add_tag('ops'))",
    ],
    bugLineIndex: 0,
    fixes: [
      { label: "def add_tag(tag, tags=None):", isCorrect: true },
      { label: "tags.extend(tag)", isCorrect: false },
      { label: "return list(tags)", isCorrect: false },
    ],
    explanation: "Default list `tags=[]` is shared across every function call in Python unless initialized from `None`.",
  },
  {
    id: "java-1",
    language: "Java",
    difficulty: "intermediate",
    title: "String reference equality bug",
    lines: [
      "boolean isAdmin(String role) {",
      "  String clean = role.trim();",
      "  if (clean == \"ADMIN\") {",
      "    return true;",
      "  }",
      "  return false;",
      "}",
    ],
    bugLineIndex: 2,
    fixes: [
      { label: "if (\"ADMIN\".equals(clean)) {", isCorrect: true },
      { label: "if (clean = \"ADMIN\") {", isCorrect: false },
      { label: "String clean = role;", isCorrect: false },
    ],
    explanation: "`==` compares object references in Java; `.equals()` compares string contents safely.",
  },
  {
    id: "cpp-1",
    language: "C++",
    difficulty: "intermediate",
    title: "Dangling reference return",
    lines: [
      "const std::string& makeGreeting(std::string name) {",
      "  std::string msg = \"Hello, \" + name;",
      "  return msg;",
      "}",
    ],
    bugLineIndex: 0,
    fixes: [
      { label: "std::string makeGreeting(std::string name) {", isCorrect: true },
      { label: "return &msg;", isCorrect: false },
      { label: "static std::string& msg;", isCorrect: false },
    ],
    explanation: "Returning a reference to local stack variable `msg` causes undefined behavior once the function exits.",
  },
  {
    id: "js-2",
    language: "JavaScript",
    difficulty: "advanced",
    title: "Missing await on async lookup",
    lines: [
      "async function hasAccess(userId) {",
      "  const user = fetchUser(userId);",
      "  if (!user.active) return false;",
      "  return true;",
      "}",
    ],
    bugLineIndex: 1,
    fixes: [
      { label: "const user = await fetchUser(userId);", isCorrect: true },
      { label: "if (user.active == null) return false;", isCorrect: false },
      { label: "return Promise.resolve(true);", isCorrect: false },
    ],
    explanation: "Without `await`, `user` is a pending Promise object, so `user.active` is `undefined`.",
  },
  {
    id: "py-2",
    language: "Python",
    difficulty: "advanced",
    title: "Late-binding closure in loop",
    lines: [
      "funcs = []",
      "for i in range(3):",
      "    funcs.append(lambda: i * 2)",
      "results = [f() for f in funcs]",
    ],
    bugLineIndex: 2,
    fixes: [
      { label: "funcs.append(lambda i=i: i * 2)", isCorrect: true },
      { label: "for i in range(1, 3):", isCorrect: false },
      { label: "results = (f() for f in funcs)", isCorrect: false },
    ],
    explanation: "Lambdas capture `i` by reference, so all 3 evaluate with `i=2` unless bound via default argument `i=i`.",
  },
];

export function DebugThisMessGame({
  onComplete,
}: {
  onComplete: (result: {
    score: number;
    maxStreak: number;
    accuracy: string;
    difficulty: string;
    isDaily: boolean;
  }) => void;
}) {
  const [diffFilter, setDiffFilter] = useState<"all" | "beginner" | "intermediate" | "advanced">("all");
  const [isDaily, setIsDaily] = useState(false);
  const [phase, setPhase] = useState<"lobby" | "playing" | "finished">("lobby");
  const [deck, setDeck] = useState<DebugPuzzle[]>([]);
  const [idx, setIdx] = useState(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(25);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [solved, setSolved] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const current = deck[idx];

  function start(daily: boolean) {
    const pool =
      diffFilter === "all" || daily
        ? DEBUG_PUZZLES
        : DEBUG_PUZZLES.filter((p) => p.difficulty === diffFilter);
    const seed = daily ? `${getTodayUtcDate()}-debug-mess` : String(Date.now());
    setDeck(seededShuffle(pool, seed).slice(0, 4));
    setIsDaily(daily);
    setIdx(0);
    setSelectedLine(null);
    setTimeLeft(25);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setSolved(0);
    setFeedback(null);
    setPhase("playing");
  }

  useEffect(() => {
    if (phase !== "playing" || feedback !== null) return;
    if (timeLeft <= 0) {
      finishRound(false, "Time ran out!");
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft, feedback]);

  function finishRound(ok: boolean, customMsg?: string) {
    if (!current) return;
    const nextStreak = ok ? streak + 1 : 0;
    const nextMax = Math.max(maxStreak, nextStreak);
    const pts = ok ? 140 + timeLeft * 6 : 0;
    const nextScore = score + pts;
    const nextSolved = ok ? solved + 1 : solved;

    setStreak(nextStreak);
    setMaxStreak(nextMax);
    setScore(nextScore);
    setSolved(nextSolved);
    setFeedback({
      ok,
      msg: customMsg ? `${customMsg} ${current.explanation}` : current.explanation,
    });

    setTimeout(() => {
      if (idx + 1 >= deck.length) {
        setPhase("finished");
        onComplete({
          score: nextScore,
          maxStreak: nextMax,
          accuracy: `${nextSolved}/${deck.length}`,
          difficulty: diffFilter,
          isDaily,
        });
      } else {
        setIdx((i) => i + 1);
        setSelectedLine(null);
        setTimeLeft(25);
        setFeedback(null);
      }
    }, 1500);
  }

  function handleLineClick(lineIdx: number) {
    if (!current || feedback !== null || selectedLine !== null) return;
    if (lineIdx === current.bugLineIndex) {
      setSelectedLine(lineIdx);
    } else {
      finishRound(false, `Line ${lineIdx + 1} wasn't the bug (line ${current.bugLineIndex + 1} was).`);
    }
  }

  function handleFixClick(isCorrect: boolean) {
    if (feedback !== null) return;
    finishRound(isCorrect, isCorrect ? "Bug squashed!" : "Wrong patch!");
  }

  return (
    <div className="lore-card-lg rounded-3xl bg-[#151515] p-6 text-[#F5F1E8] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FF5738] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#F5F1E8]">
          <Bug className="h-3.5 w-3.5" />
          GAME 03 · DEBUG THIS MESS
        </span>
        {phase === "playing" && current ? (
          <div className="flex items-center gap-2 font-mono-lore text-xs font-bold">
            <span className="rounded bg-[#7957FF] px-2 py-1">{current.language}</span>
            <span className="rounded bg-[#D5FF36] px-2 py-1 text-[#151515]">
              {score} pts
            </span>
          </div>
        ) : null}
      </div>

      {phase === "lobby" ? (
        <div className="mt-5 space-y-5">
          <h2 className="font-punch text-3xl uppercase text-[#D5FF36]">
            SPOT THE BUGGY LINE &amp; SHIP THE FIX.
          </h2>
          <p className="font-display text-sm text-[#F5F1E8]/80">
            Supports JavaScript, Python, Java, and C++. Step 1: click the buggy line. Step 2: pick the winning patch before the timer hits zero.
          </p>

          <div className="flex flex-wrap gap-2">
            {(["all", "beginner", "intermediate", "advanced"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`rounded-xl border-2 border-[#F5F1E8]/30 px-3.5 py-2 font-mono-lore text-xs font-bold uppercase ${
                  diffFilter === d
                    ? "bg-[#D5FF36] text-[#151515]"
                    : "bg-[#F5F1E8]/10 text-[#F5F1E8]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => start(false)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-3.5 font-punch text-sm uppercase text-[#F5F1E8]"
            >
              <Play className="h-4 w-4 fill-current" /> Start Debugging
            </button>
            <button
              type="button"
              onClick={() => start(true)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#D5FF36] px-5 py-3.5 font-punch text-sm uppercase text-[#151515]"
            >
              <Calendar className="h-4 w-4" /> Daily Bug Hunt
            </button>
          </div>
        </div>
      ) : null}

      {phase === "playing" && current ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-[#D5FF36]">
              {current.title} ({current.difficulty})
            </span>
            <span className="inline-flex items-center gap-1 font-mono-lore text-xs font-bold text-[#FF79B9]">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border-2 border-[#F5F1E8]/25 bg-black p-3 font-mono-lore text-xs sm:text-sm">
            {current.lines.map((line, lIdx) => {
              const isPicked = selectedLine === lIdx;
              return (
                <button
                  key={lIdx}
                  type="button"
                  onClick={() => handleLineClick(lIdx)}
                  className={`flex w-full items-center gap-3 rounded px-2 py-1 text-left transition-colors ${
                    isPicked
                      ? "bg-[#D5FF36] text-[#151515] font-bold"
                      : "hover:bg-[#7957FF]/35 text-[#F5F1E8]"
                  }`}
                >
                  <span className="w-5 shrink-0 select-none opacity-50">{lIdx + 1}</span>
                  <code className="whitespace-pre">{line || " "}</code>
                </button>
              );
            })}
          </div>

          {selectedLine === null && feedback === null ? (
            <p className="font-mono-lore text-xs text-[#D5FF36]">
              Step 1/2: Click the line containing the bug.
            </p>
          ) : null}

          {selectedLine !== null && feedback === null ? (
            <div className="space-y-2">
              <p className="font-mono-lore text-xs text-[#D5FF36]">
                Step 2/2: Line {selectedLine + 1} flagged! Choose the right fix:
              </p>
              <div className="grid gap-2">
                {current.fixes.map((fix) => (
                  <button
                    key={fix.label}
                    type="button"
                    onClick={() => handleFixClick(fix.isCorrect)}
                    className="rounded-xl border-2 border-[#D5FF36] bg-[#F5F1E8] px-4 py-2.5 text-left font-mono-lore text-xs font-bold text-[#151515] hover:bg-[#D5FF36]"
                  >
                    {fix.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {feedback ? (
            <div
              className={`rounded-xl border-2 border-[#151515] p-4 font-display text-sm font-bold text-[#151515] ${
                feedback.ok ? "bg-[#D5FF36]" : "bg-[#FF79B9]"
              }`}
            >
              {feedback.msg}
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === "finished" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl bg-[#D5FF36] p-6 text-[#151515]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Trophy className="h-4 w-4" /> DEBUG RUN COMPLETE
            </div>
            <div className="mt-1 font-punch text-5xl">{score.toLocaleString()} PTS</div>
            <p className="mt-2 font-mono-lore text-xs font-bold">
              Bugs Squashed: {solved}/{deck.length} · Max Streak: {maxStreak}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPhase("lobby")}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-5 py-3 font-punch text-xs uppercase text-[#F5F1E8]"
          >
            <RotateCcw className="h-4 w-4" /> Debug Again
          </button>
        </div>
      ) : null}
    </div>
  );
}
