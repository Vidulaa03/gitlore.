"use client";

import { useState } from "react";
import { Calendar, Check, Copy, Lightbulb, Play, RotateCcw, Trophy } from "lucide-react";
import { getTodayUtcDate, seededShuffle } from "@/lib/arcade-store";
import { encodeGroupChallenge } from "@/lib/social-generators";
import type { AnnualRecapData } from "@/types/gitlore";

interface MysteryProfile {
  id: string;
  correctLabel: string;
  options: string[];
  languages: { name: string; pct: number; color: string }[];
  reposTouched: number;
  prsMerged: number;
  peakMonth: string;
  commitPattern: string;
  heatmapBars: number[];
}

const CASES: MysteryProfile[] = [
  {
    id: "m1",
    correctLabel: "The Side Quest Addict",
    options: [
      "The Side Quest Addict",
      "The One-Person Army",
      "The Group Project Survivor",
      "The Master Builder",
    ],
    languages: [
      { name: "TypeScript", pct: 44, color: "#7957FF" },
      { name: "Rust", pct: 26, color: "#FF5738" },
      { name: "Python", pct: 18, color: "#FF79B9" },
      { name: "Go", pct: 12, color: "#D5FF36" },
    ],
    reposTouched: 34,
    prsMerged: 11,
    peakMonth: "October",
    commitPattern: "Started 19 new repos in 4 months; 3 got READMEs.",
    heatmapBars: [1, 2, 1, 4, 2, 0, 1, 3, 2, 9, 4, 2],
  },
  {
    id: "m2",
    correctLabel: "The Group Project Survivor",
    options: [
      "The 2 AM Club",
      "The Group Project Survivor",
      "The One-Person Army",
      "The Language Hopper",
    ],
    languages: [
      { name: "TypeScript", pct: 62, color: "#7957FF" },
      { name: "CSS", pct: 24, color: "#FF79B9" },
      { name: "SQL", pct: 14, color: "#D5FF36" },
    ],
    reposTouched: 6,
    prsMerged: 118,
    peakMonth: "March",
    commitPattern: "118 PRs + 84 code reviews across 3 shared team repositories.",
    heatmapBars: [4, 5, 8, 6, 5, 4, 4, 5, 6, 5, 5, 4],
  },
  {
    id: "m3",
    correctLabel: "The Language Hopper",
    options: [
      "The Master Builder",
      "The Fix-It Freak",
      "The Language Hopper",
      "The One-Person Army",
    ],
    languages: [
      { name: "Python", pct: 25, color: "#FF79B9" },
      { name: "Rust", pct: 24, color: "#FF5738" },
      { name: "Zig", pct: 21, color: "#D5FF36" },
      { name: "Elixir", pct: 16, color: "#7957FF" },
      { name: "Lua", pct: 14, color: "#151515" },
    ],
    reposTouched: 14,
    prsMerged: 8,
    peakMonth: "August",
    commitPattern: "New ecosystem every 6 weeks; compiler docs permanently open.",
    heatmapBars: [2, 3, 4, 2, 3, 4, 3, 6, 3, 2, 3, 2],
  },
  {
    id: "m4",
    correctLabel: "The Master Builder",
    options: [
      "The Master Builder",
      "The Side Quest Addict",
      "The 2 AM Club",
      "The Language Hopper",
    ],
    languages: [
      { name: "Java", pct: 78, color: "#FF5738" },
      { name: "SQL", pct: 14, color: "#7957FF" },
      { name: "Shell", pct: 8, color: "#D5FF36" },
    ],
    reposTouched: 3,
    prsMerged: 47,
    peakMonth: "September",
    commitPattern: "88% of commits went into one flagship backend platform.",
    heatmapBars: [4, 4, 5, 5, 6, 5, 5, 6, 8, 6, 5, 5],
  },
  {
    id: "m5",
    correctLabel: "The 2 AM Club",
    options: [
      "The Group Project Survivor",
      "The Master Builder",
      "The 2 AM Club",
      "The Fix-It Freak",
    ],
    languages: [
      { name: "JavaScript", pct: 58, color: "#D5FF36" },
      { name: "C++", pct: 42, color: "#7957FF" },
    ],
    reposTouched: 9,
    prsMerged: 4,
    peakMonth: "November",
    commitPattern: "Quiet for 3 weeks, then 140 commits during a single weekend sprint.",
    heatmapBars: [0, 1, 0, 2, 0, 1, 0, 0, 1, 2, 10, 1],
  },
];

export function WhoCodedItGame({
  recap,
  onComplete,
}: {
  recap: AnnualRecapData;
  onComplete: (result: {
    score: number;
    maxStreak: number;
    accuracy: string;
    difficulty: string;
    isDaily: boolean;
  }) => void;
}) {
  const [difficulty, setDifficulty] = useState<"rookie" | "pro" | "detective">("pro");
  const [isDaily, setIsDaily] = useState(false);
  const [phase, setPhase] = useState<"lobby" | "playing" | "finished">("lobby");
  const [deck, setDeck] = useState<MysteryProfile[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [eliminated, setEliminated] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  const current = deck[idx];

  function start(daily: boolean) {
    const seed = daily ? `${getTodayUtcDate()}-who-coded-it` : String(Date.now());
    setDeck(seededShuffle(CASES, seed));
    setIsDaily(daily);
    setIdx(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setShowHint(false);
    setEliminated(null);
    setPicked(null);
    setPhase("playing");
  }

  function pickOption(opt: string) {
    if (!current || picked !== null) return;
    setPicked(opt);
    const ok = opt === current.correctLabel;
    const hintPenalty = showHint || eliminated ? 40 : 0;
    const diffMult = difficulty === "detective" ? 1.5 : difficulty === "pro" ? 1.2 : 1;
    const nextStreak = ok ? streak + 1 : 0;
    const nextMax = Math.max(maxStreak, nextStreak);
    const pts = ok ? Math.max(60, Math.round((180 - hintPenalty) * diffMult)) : 0;
    const nextScore = score + pts;
    const nextCorrect = ok ? correct + 1 : correct;

    setStreak(nextStreak);
    setMaxStreak(nextMax);
    setScore(nextScore);
    setCorrect(nextCorrect);

    setTimeout(() => {
      if (idx + 1 >= deck.length) {
        setPhase("finished");
        onComplete({
          score: nextScore,
          maxStreak: nextMax,
          accuracy: `${nextCorrect}/${deck.length}`,
          difficulty,
          isDaily,
        });
      } else {
        setIdx((i) => i + 1);
        setShowHint(false);
        setEliminated(null);
        setPicked(null);
      }
    }, 1050);
  }

  function useEliminateHint() {
    if (!current || eliminated) return;
    const wrong = current.options.find((o) => o !== current.correctLabel);
    if (wrong) setEliminated(wrong);
  }

  async function shareChallenge() {
    const token = encodeGroupChallenge({
      challenger: recap.user.username,
      archetype: recap.personality.title,
      commits: recap.totals.commits,
      topLanguage: recap.topLanguage.name,
      arcadeScore: score,
      gameName: "Who Coded It?",
    });
    const url = `${window.location.origin}/arcade?challenge=${encodeURIComponent(token)}`;
    await navigator.clipboard?.writeText(url);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2000);
  }

  return (
    <div className="lore-card-lg rounded-3xl bg-[#7957FF] p-6 text-[#F5F1E8] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border-2 border-[#151515] bg-[#FF79B9] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515]">
          GAME 02 · WHO CODED IT?
        </span>
        {phase === "playing" ? (
          <div className="flex items-center gap-2 font-mono-lore text-xs font-bold">
            <span className="rounded-lg bg-[#151515] px-2.5 py-1 text-[#D5FF36]">
              Case {idx + 1}/{deck.length}
            </span>
            <span className="rounded-lg bg-[#F5F1E8] px-2.5 py-1 text-[#151515]">
              {score} pts
            </span>
          </div>
        ) : null}
      </div>

      {phase === "lobby" ? (
        <div className="mt-5 space-y-5">
          <h2 className="font-punch text-3xl uppercase">
            DECODE THE MYSTERY DEVELOPER PROFILE.
          </h2>
          <p className="font-display text-sm text-[#F5F1E8]/85">
            Inspect anonymized contribution rhythms, languages, and repo spread — then match the profile out of 4 suspects.
          </p>

          <div className="flex flex-wrap gap-2">
            {(["rookie", "pro", "detective"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`rounded-xl border-2 border-[#151515] px-4 py-2 font-mono-lore text-xs font-bold uppercase ${
                  difficulty === d
                    ? "bg-[#D5FF36] text-[#151515]"
                    : "bg-[#151515] text-[#F5F1E8]"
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
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#D5FF36] px-6 py-3.5 font-punch text-sm uppercase text-[#151515]"
            >
              <Play className="h-4 w-4 fill-current" />
              Investigate 5 Profiles
            </button>
            <button
              type="button"
              onClick={() => start(true)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#151515] px-5 py-3.5 font-punch text-sm uppercase text-[#FF79B9]"
            >
              <Calendar className="h-4 w-4" />
              Daily Case
            </button>
          </div>
        </div>
      ) : null}

      {phase === "playing" && current ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#151515] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-lore text-xs">
              <span className="text-[#D5FF36]">ANONYMIZED EVIDENCE</span>
              <span>
                {current.reposTouched} repos · {current.prsMerged} PRs
              </span>
            </div>

            {/* Contribution bars */}
            <div>
              <div className="mb-1.5 font-mono-lore text-[10px] uppercase text-[#F5F1E8]/70">
                12-Month Contribution Shape
              </div>
              <div className="flex h-16 items-end gap-1.5">
                {current.heatmapBars.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t bg-[#D5FF36]"
                    style={{ height: `${Math.max(10, val * 10)}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Language stacked bar */}
            <div className="space-y-1.5">
              <div className="flex h-5 overflow-hidden rounded-lg border border-[#F5F1E8]/30">
                {current.languages.map((l) => (
                  <div
                    key={l.name}
                    style={{ width: `${l.pct}%`, backgroundColor: l.color }}
                    title={`${l.name} ${l.pct}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2 font-mono-lore text-[11px]">
                {current.languages.map((l) => (
                  <span key={l.name}>
                    {l.name} {l.pct}%
                  </span>
                ))}
              </div>
            </div>

            {difficulty !== "detective" || showHint ? (
              <p className="font-display text-sm text-[#FF79B9]">
                Clue: {current.commitPattern}
              </p>
            ) : (
              <p className="font-mono-lore text-xs text-[#F5F1E8]/60">
                Detective mode hides the text clue unless you request a hint.
              </p>
            )}

            {showHint ? (
              <p className="font-mono-lore text-xs text-[#D5FF36]">
                Hint: Peak activity landed in {current.peakMonth}.
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowHint(true)}
              disabled={showHint}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-[11px] font-bold text-[#151515] disabled:opacity-45"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Reveal Peak Month
            </button>
            <button
              type="button"
              onClick={useEliminateHint}
              disabled={Boolean(eliminated)}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-[11px] font-bold text-[#151515] disabled:opacity-45"
            >
              50/50 Eliminate 1
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {current.options.map((opt) => {
              const isElim = eliminated === opt;
              const isSelected = picked === opt;
              const isAnswer = opt === current.correctLabel;
              let bg = "bg-[#F5F1E8] text-[#151515]";
              if (picked !== null) {
                if (isAnswer) bg = "bg-[#D5FF36] text-[#151515]";
                else if (isSelected) bg = "bg-[#FF5738] text-[#F5F1E8]";
              } else if (isElim) {
                bg = "bg-[#151515]/40 text-[#F5F1E8]/40";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isElim || picked !== null}
                  onClick={() => pickOption(opt)}
                  className={`lore-btn rounded-xl px-4 py-3.5 text-left font-punch text-sm uppercase ${bg}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {phase === "finished" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] p-6 text-[#151515]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Trophy className="h-4 w-4" /> CASE CLOSED
            </div>
            <div className="mt-1 font-punch text-5xl">{score.toLocaleString()} PTS</div>
            <p className="mt-2 font-mono-lore text-xs font-bold">
              Solved {correct}/{deck.length} · Best Streak {maxStreak}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setPhase("lobby")}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#151515] px-5 py-3 font-punch text-xs uppercase text-[#D5FF36]"
            >
              <RotateCcw className="h-4 w-4" /> Play Again
            </button>
            <button
              type="button"
              onClick={shareChallenge}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF79B9] px-5 py-3 font-punch text-xs uppercase text-[#151515]"
            >
              {copiedChallenge ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedChallenge ? "Copied!" : "Challenge Friends"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
