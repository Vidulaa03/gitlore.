"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Zap } from "lucide-react";
import type { AnnualRecapData } from "@/types/gitlore";

interface RoundItem {
  id: string;
  prompt: string;
  left: string;
  right: string;
  actualWinner: string;
  reason: string;
}

function buildRounds(recap: AnnualRecapData): RoundItem[] {
  const frontendLangs = new Set(["TypeScript", "JavaScript", "CSS", "HTML", "Vue", "Svelte"]);
  const backendLangs = new Set(["Java", "Rust", "Go", "Python", "C#", "C++", "Ruby"]);

  const feScore = recap.languages
    .filter((l) => frontendLangs.has(l.name))
    .reduce((acc, l) => acc + l.percentage, 0);
  const beScore = recap.languages
    .filter((l) => backendLangs.has(l.name))
    .reduce((acc, l) => acc + l.percentage, 0);

  const stackWinner = feScore >= beScore ? "Frontend" : "Backend";

  const collabWinner =
    recap.collaborators.length >= 2 || recap.openSourcePrCount >= 10
      ? "Team player"
      : "Solo builder";

  const jsPct =
    recap.languages.find((l) =>
      ["JavaScript", "TypeScript"].includes(l.name)
    )?.percentage ?? 0;
  const pyPct =
    recap.languages.find((l) => l.name === "Python")?.percentage ?? 0;
  const langWinner = jsPct >= pyPct ? "JavaScript / TS" : "Python";

  return [
    {
      id: "stack",
      prompt: "Which side of the stack pulled you in more?",
      left: "Frontend",
      right: "Backend",
      actualWinner: stackWinner,
      reason: `Observable language bytes lean ${feScore.toFixed(0)}% frontend vs ${beScore.toFixed(0)}% backend.`,
    },
    {
      id: "collab",
      prompt: "How did your repositories ship in 2026?",
      left: "Solo builder",
      right: "Team player",
      actualWinner: collabWinner,
      reason: `${recap.collaborators.length} frequent collaborators & ${recap.openSourcePrCount} public OSS PRs recorded.`,
    },
    {
      id: "lang-duel",
      prompt: "Ecosystem showdown: which ran hotter for you?",
      left: "JavaScript / TS",
      right: "Python",
      actualWinner: langWinner,
      reason: `JS/TS accounted for ${jsPct.toFixed(1)}% vs Python at ${pyPct.toFixed(1)}%.`,
    },
  ];
}

export function ThisOrThatGame({ recap }: { recap: AnnualRecapData }) {
  const rounds = buildRounds(recap);
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});

  const finished = step >= rounds.length;
  const current = rounds[step];

  const matches = rounds.filter((r) => picks[r.id] === r.actualWinner).length;

  function choose(choice: string) {
    if (!current) return;
    setPicks((prev) => ({ ...prev, [current.id]: choice }));
    setStep((s) => s + 1);
  }

  return (
    <section className="lore-card-lg rounded-3xl bg-[#7957FF] p-6 text-[#F5F1E8] sm:p-8">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FF79B9] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515]">
          <Zap className="h-3.5 w-3.5" />
          GAME 02 · THIS OR THAT
        </span>
        <span className="font-mono-lore text-xs font-bold text-[#D5FF36]">
          {Math.min(step + 1, rounds.length)} / {rounds.length}
        </span>
      </div>

      <h2 className="mt-4 font-punch text-2xl uppercase sm:text-3xl">
        VIBE CHECK VS. RECEIPTS
      </h2>

      {!finished && current ? (
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 space-y-4"
        >
          <p className="font-display text-lg font-bold text-[#D5FF36]">
            {current.prompt}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {[current.left, current.right].map((option, idx) => (
              <button
                key={option}
                type="button"
                onClick={() => choose(option)}
                className={`lore-btn rounded-2xl px-5 py-7 font-punch text-xl uppercase ${
                  idx === 0
                    ? "bg-[#D5FF36] text-[#151515]"
                    : "bg-[#FF5738] text-[#F5F1E8]"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 space-y-3"
        >
          <div className="rounded-2xl border-2 border-[#151515] bg-[#151515] p-4">
            <div className="font-mono-lore text-xs uppercase text-[#D5FF36]">
              MATCHED YOUR DATA ON {matches} OF {rounds.length}
            </div>
          </div>

          {rounds.map((r) => {
            const matched = picks[r.id] === r.actualWinner;
            return (
              <div
                key={r.id}
                className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4 text-[#151515]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-lore text-xs font-bold">
                  <span>
                    You picked: <span className="text-[#7957FF]">{picks[r.id]}</span>
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 ${
                      matched ? "bg-[#D5FF36]" : "bg-[#FF79B9]"
                    }`}
                  >
                    Data suggests: {r.actualWinner}
                  </span>
                </div>
                <p className="mt-1.5 font-display text-xs text-[#151515]/80">
                  {r.reason}
                </p>
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setPicks({});
              setStep(0);
            }}
            className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#D5FF36] px-4 py-2.5 font-mono-lore text-xs font-bold uppercase text-[#151515]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay This or That
          </button>
        </motion.div>
      )}
    </section>
  );
}
