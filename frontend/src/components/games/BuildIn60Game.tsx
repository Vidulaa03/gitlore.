"use client";

import { useEffect, useState } from "react";
import { Calendar, Flame, Play, RotateCcw, Timer, Trophy, Zap } from "lucide-react";
import { getTodayUtcDate, seededShuffle } from "@/lib/arcade-store";

interface SprintQuestion {
  id: string;
  tier: "Warmup" | "Spicy" | "Boss";
  prompt: string;
  code: string;
  options: string[];
  answer: string;
}

const SPRINT_POOL: SprintQuestion[] = [
  {
    id: "b1",
    tier: "Warmup",
    prompt: "What does this JavaScript expression evaluate to?",
    code: `[1, 2, 3].map(x => x * 2)[1]`,
    options: ["2", "4", "6", "undefined"],
    answer: "4",
  },
  {
    id: "b2",
    tier: "Warmup",
    prompt: "What is printed by Python?",
    code: `len({"a": 1, "b": 2, "a": 3})`,
    options: ["2", "3", "4", "Error"],
    answer: "2",
  },
  {
    id: "b3",
    tier: "Warmup",
    prompt: "What is the output of this binary operation?",
    code: `1 << 4`,
    options: ["4", "8", "16", "32"],
    answer: "16",
  },
  {
    id: "b4",
    tier: "Spicy",
    prompt: "What does JavaScript output here?",
    code: `typeof null`,
    options: [`"null"`, `"undefined"`, `"object"`, `"boolean"`],
    answer: `"object"`,
  },
  {
    id: "b5",
    tier: "Spicy",
    prompt: "What is the time complexity of binary search on a sorted array of N items?",
    code: `search(sortedArr, target)`,
    options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
    answer: "O(log N)",
  },
  {
    id: "b6",
    tier: "Spicy",
    prompt: "What does this Python slice return?",
    code: `"gitwrapped"[::-1][:3]`,
    options: [`"git"`, `"dep"`, `"depp"`, `"wrapped"`],
    answer: `"dep"`,
  },
  {
    id: "b7",
    tier: "Boss",
    prompt: "Which HTTP status code specifically indicates 'Too Many Requests' (rate limiting)?",
    code: `res.status === ???`,
    options: ["401", "403", "422", "429"],
    answer: "429",
  },
  {
    id: "b8",
    tier: "Boss",
    prompt: "What does this JS array destructuring assign to `rest`?",
    code: `const [first, ...rest] = [10, 20, 30, 40];`,
    options: ["[20, 30, 40]", "[30, 40]", "20", "40"],
    answer: "[20, 30, 40]",
  },
  {
    id: "b9",
    tier: "Boss",
    prompt: "What is printed in Java?",
    code: `System.out.println(7 / 2 + 1.5);`,
    options: ["5.0", "4.5", "4", "5"],
    answer: "4.5",
  },
  {
    id: "b10",
    tier: "Spicy",
    prompt: "What does `git status --short` show for a brand new untracked file?",
    code: `?? notes.md`,
    options: ["M", "A", "??", "D"],
    answer: "??",
  },
];

export function BuildIn60Game({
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
  const [isDaily, setIsDaily] = useState(false);
  const [phase, setPhase] = useState<"lobby" | "playing" | "finished">("lobby");
  const [deck, setDeck] = useState<SprintQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);

  const current = deck[idx % Math.max(deck.length, 1)];
  const multiplier = streak >= 5 ? 3 : streak >= 2 ? 2 : 1;

  function start(daily: boolean) {
    const seed = daily ? `${getTodayUtcDate()}-build-60` : String(Date.now());
    setDeck(seededShuffle(SPRINT_POOL, seed));
    setIsDaily(daily);
    setIdx(0);
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setAnswered(0);
    setCorrect(0);
    setPhase("playing");
  }

  useEffect(() => {
    if (phase !== "playing") return;
    if (timeLeft <= 0) {
      setPhase("finished");
      onComplete({
        score,
        maxStreak,
        accuracy: `${correct}/${answered || 1}`,
        difficulty: "60s Blitz",
        isDaily,
      });
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  function pick(option: string) {
    if (!current || phase !== "playing") return;
    const ok = option === current.answer;
    const nextStreak = ok ? streak + 1 : 0;
    const nextMax = Math.max(maxStreak, nextStreak);
    const tierBase = current.tier === "Boss" ? 130 : current.tier === "Spicy" ? 100 : 80;
    const nextScore = score + (ok ? tierBase * multiplier : 0);
    const nextAnswered = answered + 1;
    const nextCorrect = correct + (ok ? 1 : 0);

    setStreak(nextStreak);
    setMaxStreak(nextMax);
    setScore(nextScore);
    setAnswered(nextAnswered);
    setCorrect(nextCorrect);
    setIdx((i) => i + 1);
  }

  return (
    <div className="lore-card-lg rounded-3xl bg-[#D5FF36] p-6 text-[#151515] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#151515] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#D5FF36]">
          <Zap className="h-3.5 w-3.5" />
          GAME 05 · BUILD IN 60
        </span>
        {phase === "playing" ? (
          <div className="flex items-center gap-2 font-mono-lore text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#151515] bg-[#FF5738] px-2.5 py-1 text-[#F5F1E8]">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
            <span className="rounded-lg border-2 border-[#151515] bg-white px-2.5 py-1">
              {multiplier}x
            </span>
            <span className="rounded-lg border-2 border-[#151515] bg-[#151515] px-2.5 py-1 text-[#D5FF36]">
              {score} pts
            </span>
          </div>
        ) : null}
      </div>

      {phase === "lobby" ? (
        <div className="mt-5 space-y-5">
          <h2 className="font-punch text-3xl uppercase">
            60-SECOND OUTPUT &amp; LOGIC BLITZ.
          </h2>
          <p className="font-display text-sm font-medium">
            Rapid-fire programming puzzles against a strict 60-second clock. Chain answers for up to 3x streak multipliers.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => start(false)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#151515] px-6 py-3.5 font-punch text-sm uppercase text-[#D5FF36]"
            >
              <Play className="h-4 w-4 fill-current" /> Start 60s Sprint
            </button>
            <button
              type="button"
              onClick={() => start(true)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#F5F1E8] px-5 py-3.5 font-punch text-sm uppercase text-[#151515]"
            >
              <Calendar className="h-4 w-4" /> Daily Blitz
            </button>
          </div>
        </div>
      ) : null}

      {phase === "playing" && current ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between font-mono-lore text-xs font-bold">
            <span className="rounded bg-[#7957FF] px-2 py-0.5 text-[#F5F1E8]">
              {current.tier}
            </span>
            <span className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#FF5738]" /> Streak: {streak}
            </span>
          </div>

          <p className="font-display text-base font-bold">{current.prompt}</p>

          <pre className="overflow-x-auto rounded-2xl border-2 border-[#151515] bg-[#151515] p-4 font-mono-lore text-sm text-[#D5FF36]">
            {current.code}
          </pre>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => pick(opt)}
                className="lore-btn rounded-xl bg-[#F5F1E8] px-4 py-3.5 font-mono-lore text-sm font-bold text-[#151515] hover:bg-[#FF79B9]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {phase === "finished" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#151515] p-6 text-[#D5FF36]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Trophy className="h-4 w-4" /> 60 SECONDS UP!
            </div>
            <div className="mt-1 font-punch text-5xl">{score.toLocaleString()} PTS</div>
            <p className="mt-2 font-mono-lore text-xs text-[#F5F1E8]">
              Solved {correct} of {answered} · Max Streak: {maxStreak}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPhase("lobby")}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-5 py-3 font-punch text-xs uppercase text-[#F5F1E8]"
          >
            <RotateCcw className="h-4 w-4" /> Run Another 60s
          </button>
        </div>
      ) : null}
    </div>
  );
}
