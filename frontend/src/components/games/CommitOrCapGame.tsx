"use client";

import { useEffect, useState } from "react";
import { Calendar, Check, Copy, Flame, Play, RotateCcw, Timer, Trophy } from "lucide-react";
import { getTodayUtcDate, seededShuffle } from "@/lib/arcade-store";
import { encodeGroupChallenge } from "@/lib/social-generators";
import type { AnnualRecapData } from "@/types/gitlore";

interface ClaimCard {
  id: string;
  statement: string;
  isReal: boolean;
  explanation: string;
}

type Difficulty = "chill" | "ranked" | "sudden-death";

const TIME_BY_DIFFICULTY: Record<Difficulty, number> = {
  chill: 12,
  ranked: 8,
  "sudden-death": 5,
};

const BASE_CLAIMS: ClaimCard[] = [
  {
    id: "c1",
    statement: "GitHub Linguist ignores vendored dependencies and generated lockfiles when calculating language percentages.",
    isReal: true,
    explanation: "REAL — GitHub Linguist intentionally filters vendored/generated files so package-lock.json doesn't skew repo stats.",
  },
  {
    id: "c2",
    statement: "You can open 200+ pull requests across open-source repos in a single calendar year.",
    isReal: true,
    explanation: "REAL — Active maintainers and automated dependency contributors routinely exceed 200 PRs/year.",
  },
  {
    id: "c3",
    statement: "A Git commit hash (SHA-1) is only 7 characters long internally.",
    isReal: false,
    explanation: "CAP — Full SHA-1 commit hashes are 40 hexadecimal characters; 7 characters is just the short display prefix.",
  },
  {
    id: "c4",
    statement: "GitHub's contribution graph counts commits made on ANY branch immediately.",
    isReal: false,
    explanation: "CAP — Commits only count on the contribution graph when made on the repository's default branch (or gh-pages).",
  },
  {
    id: "c5",
    statement: "The Linux kernel repository has over 1 million commits in its Git history.",
    isReal: true,
    explanation: "REAL — torvalds/linux crossed 1,000,000+ commits years ago and keeps climbing.",
  },
  {
    id: "c6",
    statement: "GitHub restricts every repository to at most 10 programming languages.",
    isReal: false,
    explanation: "CAP — Large monorepos can contain dozens of detected languages in Linguist.",
  },
  {
    id: "c7",
    statement: "Deleting a Git branch immediately deletes all commits that were ever pushed to it from Git's object store.",
    isReal: false,
    explanation: "CAP — Commits linger in reflogs and dangling objects until garbage collection prunes them.",
  },
  {
    id: "c8",
    statement: "Git was created in 2005 by Linus Torvalds in roughly two weeks to manage Linux kernel development.",
    isReal: true,
    explanation: "REAL — Initial self-hosting Git landed in April 2005 after BitKeeper access ended.",
  },
  {
    id: "c9",
    statement: "A single commit can modify 1,000+ files at once without breaking Git.",
    isReal: true,
    explanation: "REAL — Automated formatters, migrations, and monorepo refactors regularly touch thousands of files in one commit.",
  },
  {
    id: "c10",
    statement: "GitHub OAuth 'read:user' scope gives an app permission to push commits to your public repos.",
    isReal: false,
    explanation: "CAP — 'read:user' only reads profile data; pushing code requires write scopes like 'public_repo' or 'repo'.",
  },
  {
    id: "c11",
    statement: "A repository can have an empty initial commit created with `git commit --allow-empty`.",
    isReal: true,
    explanation: "REAL — Developers often use `--allow-empty` to trigger CI pipelines or mark repo milestones.",
  },
  {
    id: "c12",
    statement: "Squash-merging a 15-commit pull request preserves all 15 separate commit hashes on the target branch.",
    isReal: false,
    explanation: "CAP — Squash-merge combines all changes into a single new commit on the target branch.",
  },
];

export function CommitOrCapGame({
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
  const [difficulty, setDifficulty] = useState<Difficulty>("ranked");
  const [isDaily, setIsDaily] = useState(false);
  const [phase, setPhase] = useState<"lobby" | "playing" | "finished">("lobby");
  const [deck, setDeck] = useState<ClaimCard[]>([]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [copiedChallenge, setCopiedChallenge] = useState(false);

  const current = deck[roundIdx];
  const multiplier = streak >= 5 ? 3 : streak >= 2 ? 2 : 1;

  function startGame(dailyMode: boolean) {
    const personalCard: ClaimCard = {
      id: "personal-stat",
      statement: `@${recap.user.username} recorded ${recap.totals.commits.toLocaleString()} commits across ${recap.totals.repositoriesTouched} repositories in ${recap.year}.`,
      isReal: true,
      explanation: `REAL — Straight from your active ${recap.isDemo ? "Demo" : "GitHub"} recap receipts!`,
    };
    const pool = [personalCard, ...BASE_CLAIMS];
    const seed = dailyMode
      ? `${getTodayUtcDate()}-commit-or-cap`
      : String(Date.now());
    const chosen = seededShuffle(pool, seed).slice(0, 10);

    setIsDaily(dailyMode);
    setDeck(chosen);
    setRoundIdx(0);
    setTimeLeft(TIME_BY_DIFFICULTY[difficulty]);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setFeedback(null);
    setPhase("playing");
  }

  useEffect(() => {
    if (phase !== "playing" || feedback !== null) return;
    if (timeLeft <= 0) {
      handleAnswer(null);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft, feedback]);

  function handleAnswer(guessReal: boolean | null) {
    if (!current || feedback !== null) return;
    const isCorrect = guessReal !== null && guessReal === current.isReal;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);
    const speedBonus = isCorrect ? timeLeft * 10 : 0;
    const roundPoints = isCorrect ? (100 + speedBonus) * multiplier : 0;
    const nextScore = score + roundPoints;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;

    setStreak(nextStreak);
    setMaxStreak(nextMaxStreak);
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setFeedback({
      correct: isCorrect,
      text:
        guessReal === null
          ? `TIME UP! ${current.explanation}`
          : current.explanation,
    });

    setTimeout(() => {
      if (roundIdx + 1 >= deck.length) {
        setPhase("finished");
        onComplete({
          score: nextScore,
          maxStreak: nextMaxStreak,
          accuracy: `${nextCorrect}/${deck.length}`,
          difficulty,
          isDaily,
        });
      } else {
        setRoundIdx((i) => i + 1);
        setTimeLeft(TIME_BY_DIFFICULTY[difficulty]);
        setFeedback(null);
      }
    }, 1250);
  }

  async function shareResult() {
    const token = encodeGroupChallenge({
      challenger: recap.user.username,
      archetype: recap.personality.title,
      commits: recap.totals.commits,
      topLanguage: recap.topLanguage.name,
      arcadeScore: score,
      gameName: "Commit or Cap?",
    });
    const url = `${window.location.origin}/arcade?challenge=${encodeURIComponent(token)}`;
    await navigator.clipboard?.writeText(url);
    setCopiedChallenge(true);
    setTimeout(() => setCopiedChallenge(false), 2000);
  }

  return (
    <div className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-6 text-[#151515] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
          GAME 01 · COMMIT OR CAP?
        </span>
        {phase === "playing" ? (
          <div className="flex items-center gap-3 font-mono-lore text-xs font-bold">
            <span className="rounded-lg border-2 border-[#151515] bg-white px-2.5 py-1">
              Round {roundIdx + 1}/{deck.length}
            </span>
            <span className="rounded-lg border-2 border-[#151515] bg-[#7957FF] px-2.5 py-1 text-[#F5F1E8]">
              {multiplier}x Streak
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
            REAL GITHUB FACT OR COMPLETE CAP?
          </h2>
          <p className="font-display text-sm text-[#151515]/80">
            10 rapid-fire rounds. Beat the countdown timer to stack streak multipliers up to 3x.
          </p>

          <div>
            <div className="font-mono-lore text-xs font-bold uppercase text-[#7957FF]">
              Select Difficulty
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["chill", "ranked", "sudden-death"] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`rounded-xl border-2 border-[#151515] px-4 py-2 font-mono-lore text-xs font-bold uppercase ${
                    difficulty === d ? "bg-[#D5FF36]" : "bg-white"
                  }`}
                >
                  {d} ({TIME_BY_DIFFICULTY[d]}s)
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => startGame(false)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-3.5 font-punch text-sm uppercase text-[#F5F1E8]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start 10 Rounds
            </button>
            <button
              type="button"
              onClick={() => startGame(true)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#151515] px-5 py-3.5 font-punch text-sm uppercase text-[#D5FF36]"
            >
              <Calendar className="h-4 w-4" />
              Play Daily Challenge
            </button>
          </div>
        </div>
      ) : null}

      {phase === "playing" && current ? (
        <div className="mt-5 space-y-5">
          {/* Timer bar */}
          <div className="flex items-center gap-3">
            <Timer className="h-4 w-4 text-[#FF5738]" />
            <div className="h-3.5 flex-1 overflow-hidden rounded-full border-2 border-[#151515] bg-white">
              <div
                className="h-full bg-[#FF5738] transition-all duration-300"
                style={{
                  width: `${Math.round((timeLeft / TIME_BY_DIFFICULTY[difficulty]) * 100)}%`,
                }}
              />
            </div>
            <span className="font-mono-lore text-xs font-bold">{timeLeft}s</span>
          </div>

          <div className="rounded-2xl border-[3px] border-[#151515] bg-white p-6">
            <p className="font-punch text-xl leading-snug sm:text-2xl">
              &ldquo;{current.statement}&rdquo;
            </p>
          </div>

          {feedback ? (
            <div
              className={`rounded-2xl border-2 border-[#151515] p-4 font-display text-sm font-bold ${
                feedback.correct ? "bg-[#D5FF36]" : "bg-[#FF79B9]"
              }`}
            >
              {feedback.text}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="lore-btn rounded-2xl bg-[#D5FF36] py-5 font-punch text-xl uppercase text-[#151515]"
              >
                REAL
              </button>
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="lore-btn rounded-2xl bg-[#FF5738] py-5 font-punch text-xl uppercase text-[#F5F1E8]"
              >
                CAP
              </button>
            </div>
          )}
        </div>
      ) : null}

      {phase === "finished" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] p-6">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Trophy className="h-4 w-4" />
              FINAL SCORE {isDaily ? "· DAILY CHALLENGE" : ""}
            </div>
            <div className="mt-1 font-punch text-5xl">{score.toLocaleString()} PTS</div>
            <div className="mt-2 flex flex-wrap gap-4 font-mono-lore text-xs font-bold">
              <span>Accuracy: {correctCount}/{deck.length}</span>
              <span className="flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-[#FF5738]" /> Max Streak: {maxStreak}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setPhase("lobby")}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#151515] px-5 py-3 font-punch text-xs uppercase text-[#D5FF36]"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={shareResult}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#7957FF] px-5 py-3 font-punch text-xs uppercase text-[#F5F1E8]"
            >
              {copiedChallenge ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedChallenge ? "Challenge Link Copied!" : "Challenge Friends"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
