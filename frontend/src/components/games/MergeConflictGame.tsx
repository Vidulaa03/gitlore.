"use client";

import { useEffect, useState } from "react";
import { Calendar, GitMerge, Play, RotateCcw, Timer, Trophy } from "lucide-react";
import { getTodayUtcDate, seededShuffle } from "@/lib/arcade-store";

interface GitScenario {
  level: number;
  title: string;
  situation: string;
  terminalSnippet: string;
  choices: { label: string; isCorrect: boolean }[];
  explanation: string;
}

const SCENARIOS: GitScenario[] = [
  {
    level: 1,
    title: "Accidental Detached HEAD",
    situation:
      "You checked out an old commit hash to inspect a bug, made 2 fixes, and committed them — now `git status` warns you are in detached HEAD state.",
    terminalSnippet: "HEAD detached from main\n2 commits ahead of v1.4.0",
    choices: [
      { label: "git switch -c fix/rescue-commits", isCorrect: true },
      { label: "git checkout main --force", isCorrect: false },
      { label: "git reset --hard HEAD~2", isCorrect: false },
    ],
    explanation: "`git switch -c <branch>` creates a named branch pointing at your current commits so nothing gets orphaned.",
  },
  {
    level: 2,
    title: "Merge Conflict in package.json",
    situation:
      "While merging `main` into `feat/recap`, Git paused on a dependency version conflict. You want both `framer-motion` and the bumped `lucide-react` from `main`.",
    terminalSnippet:
      "<<<<<<< HEAD\n  \"framer-motion\": \"^12.4.0\"\n=======\n  \"lucide-react\": \"^0.511.0\"\n>>>>>>> main",
    choices: [
      { label: "Keep both entries, remove conflict markers, then `git add package.json && git commit`", isCorrect: true },
      { label: "Run `git merge --abort` and force-push your branch", isCorrect: false },
      { label: "Leave the `=======` markers in place so CI chooses", isCorrect: false },
    ],
    explanation: "Resolving a merge conflict requires editing the file to valid syntax, staging it with `git add`, and completing the merge commit.",
  },
  {
    level: 3,
    title: "Production Hotfix Without Unfinished Features",
    situation:
      "`feat/v2` has 14 experimental commits plus 1 urgent crash fix (`9f21c4a`) that production needs right now on `main`.",
    terminalSnippet:
      "main:    A---B\nfeat/v2:      \\---C---D---9f21c4a(fix)---E",
    choices: [
      { label: "git switch main && git cherry-pick 9f21c4a", isCorrect: true },
      { label: "git switch main && git merge feat/v2", isCorrect: false },
      { label: "git rebase main feat/v2", isCorrect: false },
    ],
    explanation: "`git cherry-pick` copies only commit `9f21c4a` onto `main` without pulling in unfinished experimental commits.",
  },
  {
    level: 4,
    title: "Safe History Sync on Shared Branch",
    situation:
      "You amended a commit locally on a shared feature branch after pulling. Now `git push` is rejected. Another teammate also pushed commits to that branch.",
    terminalSnippet:
      "! [rejected] feat/arcade -> feat/arcade (non-fast-forward)",
    choices: [
      { label: "git fetch origin && git rebase origin/feat/arcade (or pull) before pushing", isCorrect: true },
      { label: "git push --force (overwrite teammate commits)", isCorrect: false },
      { label: "Delete `.git` and re-init the repository", isCorrect: false },
    ],
    explanation: "Never blind `--force` push over a shared branch; fetching and rebasing/merging preserves your teammate's work.",
  },
  {
    level: 5,
    title: "Mystery Regression Hunt",
    situation:
      "Tests passed at tag `v2.0` (200 commits ago) and fail on `HEAD`. You need the fastest deterministic Git workflow to pinpoint the exact breaking commit.",
    terminalSnippet:
      "v2.0 (good) -------- [200 commits] -------- HEAD (broken)",
    choices: [
      { label: "git bisect start && git bisect bad && git bisect good v2.0", isCorrect: true },
      { label: "git log --oneline and manually checkout all 200 commits", isCorrect: false },
      { label: "git revert v2.0..HEAD", isCorrect: false },
    ],
    explanation: "`git bisect` binary-searches the 200 commits in ~8 steps to isolate the exact commit that introduced the regression.",
  },
];

export function MergeConflictGame({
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
  const [deck, setDeck] = useState<GitScenario[]>([]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const current = deck[idx];

  function start(daily: boolean) {
    const ordered = daily
      ? seededShuffle(SCENARIOS, `${getTodayUtcDate()}-merge-conflict`)
      : SCENARIOS;
    setDeck(ordered);
    setIsDaily(daily);
    setIdx(0);
    setTimeLeft(20);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrect(0);
    setFeedback(null);
    setPhase("playing");
  }

  useEffect(() => {
    if (phase !== "playing" || feedback !== null) return;
    if (timeLeft <= 0) {
      choose(false, true);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft, feedback]);

  function choose(isCorrect: boolean, timedOut = false) {
    if (!current || feedback !== null) return;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextMax = Math.max(maxStreak, nextStreak);
    const levelBonus = current.level * 25;
    const pts = isCorrect ? 100 + levelBonus + timeLeft * 5 : 0;
    const nextScore = score + pts;
    const nextCorrect = isCorrect ? correct + 1 : correct;

    setStreak(nextStreak);
    setMaxStreak(nextMax);
    setScore(nextScore);
    setCorrect(nextCorrect);
    setFeedback({
      ok: isCorrect,
      msg: timedOut ? `TIME UP! ${current.explanation}` : current.explanation,
    });

    setTimeout(() => {
      if (idx + 1 >= deck.length) {
        setPhase("finished");
        onComplete({
          score: nextScore,
          maxStreak: nextMax,
          accuracy: `${nextCorrect}/${deck.length}`,
          difficulty: "L1-L5 Escalating",
          isDaily,
        });
      } else {
        setIdx((i) => i + 1);
        setTimeLeft(Math.max(12, 22 - (idx + 1) * 2));
        setFeedback(null);
      }
    }, 1500);
  }

  return (
    <div className="lore-card-lg rounded-3xl bg-[#FF79B9] p-6 text-[#151515] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
          <GitMerge className="h-3.5 w-3.5" />
          GAME 04 · THE MERGE CONFLICT
        </span>
        {phase === "playing" && current ? (
          <div className="flex items-center gap-2 font-mono-lore text-xs font-bold">
            <span className="rounded bg-[#151515] px-2.5 py-1 text-[#D5FF36]">
              Level {current.level}/5
            </span>
            <span className="rounded bg-white px-2.5 py-1 border border-[#151515]">
              {score} pts
            </span>
          </div>
        ) : null}
      </div>

      {phase === "lobby" ? (
        <div className="mt-5 space-y-5">
          <h2 className="font-punch text-3xl uppercase">
            SURVIVE 5 ESCALATING GIT DISASTERS.
          </h2>
          <p className="font-display text-sm font-medium">
            From detached HEAD rescues to surgical cherry-picks and `git bisect` — pick the safe command before the timer drops.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => start(false)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#151515] px-6 py-3.5 font-punch text-sm uppercase text-[#D5FF36]"
            >
              <Play className="h-4 w-4 fill-current" /> Enter Conflict Zone
            </button>
            <button
              type="button"
              onClick={() => start(true)}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#F5F1E8] px-5 py-3.5 font-punch text-sm uppercase text-[#151515]"
            >
              <Calendar className="h-4 w-4" /> Daily Crisis
            </button>
          </div>
        </div>
      ) : null}

      {phase === "playing" && current ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-punch text-xl uppercase">{current.title}</h3>
            <span className="inline-flex items-center gap-1 rounded-lg border-2 border-[#151515] bg-[#D5FF36] px-2.5 py-1 font-mono-lore text-xs font-bold">
              <Timer className="h-3.5 w-3.5" /> {timeLeft}s
            </span>
          </div>

          <p className="font-display text-sm font-medium">{current.situation}</p>

          <pre className="overflow-x-auto rounded-2xl border-2 border-[#151515] bg-[#151515] p-4 font-mono-lore text-xs text-[#D5FF36]">
            {current.terminalSnippet}
          </pre>

          {feedback ? (
            <div
              className={`rounded-2xl border-2 border-[#151515] p-4 font-display text-sm font-bold ${
                feedback.ok ? "bg-[#D5FF36]" : "bg-[#FF5738] text-[#F5F1E8]"
              }`}
            >
              {feedback.msg}
            </div>
          ) : (
            <div className="grid gap-2.5">
              {current.choices.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => choose(c.isCorrect)}
                  className="lore-btn rounded-xl bg-[#F5F1E8] px-4 py-3 text-left font-mono-lore text-xs font-bold text-[#151515] hover:bg-[#D5FF36]"
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {phase === "finished" ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#151515] p-6 text-[#D5FF36]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Trophy className="h-4 w-4" /> TREE CLEAN · WORKING DIRECTORY SAFE
            </div>
            <div className="mt-1 font-punch text-5xl">{score.toLocaleString()} PTS</div>
            <p className="mt-2 font-mono-lore text-xs text-[#F5F1E8]">
              Scenarios Solved: {correct}/{deck.length} · Best Streak: {maxStreak}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPhase("lobby")}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#F5F1E8] px-5 py-3 font-punch text-xs uppercase text-[#151515]"
          >
            <RotateCcw className="h-4 w-4" /> Replay Scenarios
          </button>
        </div>
      ) : null}
    </div>
  );
}
