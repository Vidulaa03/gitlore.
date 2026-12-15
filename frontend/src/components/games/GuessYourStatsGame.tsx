"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles } from "lucide-react";
import type { AnnualRecapData } from "@/types/gitlore";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function GuessYourStatsGame({ recap }: { recap: AnnualRecapData }) {
  const maxGuessCommits = Math.max(2500, Math.ceil(recap.totals.commits * 1.6));
  const [commitGuess, setCommitGuess] = useState(
    Math.round(maxGuessCommits * 0.4)
  );
  const [langGuess, setLangGuess] = useState(
    recap.languages[1]?.name ?? recap.topLanguage.name
  );
  const [monthGuess, setMonthGuess] = useState("March");
  const [revealed, setRevealed] = useState(false);

  const commitDiff = Math.abs(commitGuess - recap.totals.commits);
  const commitRatio =
    recap.totals.commits > 0
      ? Math.max(0, 1 - commitDiff / Math.max(recap.totals.commits, 100))
      : commitGuess === 0
      ? 1
      : 0;
  const commitPts = Math.round(commitRatio * 40);
  const langPts = langGuess === recap.topLanguage.name ? 30 : 0;
  const monthPts = monthGuess === recap.peakMonth ? 30 : 0;
  const totalScore = commitPts + langPts + monthPts;

  const langChoices = Array.from(
    new Set([
      ...recap.languages.slice(0, 4).map((l) => l.name),
      "JavaScript",
      "Python",
      "TypeScript",
    ])
  ).slice(0, 4);

  return (
    <section className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-6 text-[#151515] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
          <HelpCircle className="h-3.5 w-3.5" />
          GAME 01 · GUESS YOUR STATS
        </span>
        <span className="font-mono-lore text-xs font-bold text-[#7957FF]">
          MAX SCORE: 100 PTS
        </span>
      </div>

      <h2 className="mt-4 font-punch text-2xl uppercase sm:text-3xl">
        HOW WELL DO YOU KNOW YOUR {recap.year}?
      </h2>

      <div className="mt-6 space-y-6">
        {/* Question 1: Commits slider */}
        <div className="rounded-2xl border-2 border-[#151515] bg-white p-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="commit-guess-slider"
              className="font-display text-sm font-bold"
            >
              1. How many commits did you record in {recap.year}?
            </label>
            <span className="rounded-lg border-2 border-[#151515] bg-[#FF5738] px-3 py-1 font-punch text-lg text-[#F5F1E8]">
              {commitGuess.toLocaleString()}
            </span>
          </div>
          <input
            id="commit-guess-slider"
            type="range"
            min={0}
            max={maxGuessCommits}
            step={10}
            disabled={revealed}
            value={commitGuess}
            onChange={(e) => setCommitGuess(Number(e.target.value))}
            className="mt-3 w-full accent-[#7957FF]"
          />
          {revealed ? (
            <p className="mt-2 font-mono-lore text-xs font-bold text-[#7957FF]">
              Actual: {recap.totals.commits.toLocaleString()} commits ({commitPts}/40 pts)
            </p>
          ) : null}
        </div>

        {/* Question 2: Top Language */}
        <div className="rounded-2xl border-2 border-[#151515] bg-white p-4">
          <div className="font-display text-sm font-bold">
            2. Which programming language topped your year?
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {langChoices.map((lang) => (
              <button
                key={lang}
                type="button"
                disabled={revealed}
                onClick={() => setLangGuess(lang)}
                className={`rounded-xl border-2 border-[#151515] px-3 py-2 font-mono-lore text-xs font-bold transition-colors ${
                  langGuess === lang
                    ? "bg-[#7957FF] text-[#F5F1E8]"
                    : "bg-[#F5F1E8] text-[#151515] hover:bg-[#D5FF36]"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
          {revealed ? (
            <p className="mt-2 font-mono-lore text-xs font-bold text-[#7957FF]">
              Actual: {recap.topLanguage.name} ({langPts}/30 pts)
            </p>
          ) : null}
        </div>

        {/* Question 3: Peak Month */}
        <div className="rounded-2xl border-2 border-[#151515] bg-white p-4">
          <label
            htmlFor="peak-month-select"
            className="block font-display text-sm font-bold"
          >
            3. Which month was your peak contribution era?
          </label>
          <select
            id="peak-month-select"
            disabled={revealed}
            value={monthGuess}
            onChange={(e) => setMonthGuess(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 py-2 font-mono-lore text-sm font-bold"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          {revealed ? (
            <p className="mt-2 font-mono-lore text-xs font-bold text-[#7957FF]">
              Actual: {recap.peakMonth} ({monthPts}/30 pts)
            </p>
          ) : null}
        </div>
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="lore-btn mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#151515] px-6 py-4 font-punch text-base uppercase text-[#D5FF36]"
        >
          <Sparkles className="h-5 w-5" />
          LOCK IN &amp; REVEAL TRUTH
        </button>
      ) : (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mt-6 rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
                <CheckCircle2 className="h-4 w-4" />
                SELF-AWARENESS SCORE
              </div>
              <div className="font-punch text-4xl">{totalScore} / 100</div>
              <p className="mt-1 font-display text-sm font-semibold">
                {totalScore >= 80
                  ? "Scary accurate. You know every commit by heart."
                  : totalScore >= 45
                  ? "Pretty close — your coding brain remembers the highlights!"
                  : "Plot twist! Your GitHub year moved faster than your memory."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRevealed(false)}
              className="lore-btn inline-flex items-center gap-1.5 rounded-xl bg-[#F5F1E8] px-4 py-2 font-mono-lore text-xs font-bold uppercase"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Play Again
            </button>
          </div>
        </motion.div>
      )}
    </section>
  );
}
