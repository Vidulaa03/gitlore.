"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { GitPullRequest, Info, MessageSquareWarning, Sparkles, X } from "lucide-react";
import {
  FloatingDrift,
  PixelCommitSprite,
  ScribbleArrow,
  StarBurstSticker,
} from "@/components/animations/FloatingElements";
import { useCountUp } from "@/hooks/useCountUp";
import type { AnnualRecapData } from "@/types/gitlore";

/**
 * Full-bleed magazine-cover / digital-scrapbook composition for Slide 02 ("YOUR YEAR IN NUMBERS").
 */
export function Slide02YearInNumbers({ recap }: { recap: AnnualRecapData }) {
  const [showDefs, setShowDefs] = useState(false);
  const prefersReduced = useReducedMotion();
  const burstFiredRef = useRef(false);

  const commits = useCountUp(recap.totals.commits, 1050);
  const contribs = useCountUp(recap.totals.contributions, 1150);
  const repos = useCountUp(recap.totals.repositoriesTouched, 850);
  const prs = useCountUp(recap.totals.pullRequests, 900);
  const issues = useCountUp(recap.totals.issuesOpened, 800);

  useEffect(() => {
    if (burstFiredRef.current || prefersReduced || recap.totals.commits <= 0) {
      return;
    }
    const timer = setTimeout(() => {
      burstFiredRef.current = true;
      confetti({
        particleCount: 28,
        spread: 60,
        startVelocity: 26,
        origin: { x: 0.5, y: 0.42 },
        colors: ["#D5FF36", "#FF5738", "#FF79B9", "#7957FF"],
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [prefersReduced, recap.totals.commits]);

  const commitDigits = recap.totals.commits.toLocaleString().length;
  const heroSizeClass =
    commitDigits >= 6
      ? "text-[4.5rem] sm:text-[6.8rem] lg:text-[8.6rem] xl:text-[9.5rem]"
      : commitDigits >= 4
      ? "text-[5.2rem] sm:text-[8rem] lg:text-[10.5rem] xl:text-[11.5rem]"
      : "text-[6rem] sm:text-[9rem] lg:text-[11.5rem] xl:text-[12.5rem]";

  const contribDigits = recap.totals.contributions.toLocaleString().length;
  const burstSizeClass =
    contribDigits >= 7
      ? "text-xl sm:text-2xl"
      : contribDigits >= 6
      ? "text-2xl sm:text-[1.65rem]"
      : contribDigits >= 5
      ? "text-2xl sm:text-3xl"
      : "text-3xl sm:text-4xl";

  const miniStrip = recap.heatmap
    .filter((_, idx) => idx % 13 === 0)
    .slice(0, 28);

  const commitCaption =
    recap.totals.commits === 0
      ? "0 commits yet — your plot is about to start."
      : `${recap.totals.commits.toLocaleString()} times you said: "one last commit."`;

  const repoCaption =
    recap.totals.repositoriesTouched === 1
      ? "1 focused repository. Loyal to the craft."
      : `${recap.totals.repositoriesTouched} repositories. Not exactly a quiet year.`;

  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-2 sm:px-8 lg:px-12">
      {/* Editorial Top Strip */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="-rotate-2 rounded-lg border-2 border-[#D5FF36] bg-[#7957FF] px-2.5 py-0.5 font-mono-lore text-[11px] font-bold tracking-wider text-[#F5F1E8]">
            issue #{recap.year} · slide 02
          </span>
          <h2 className="font-punch text-2xl leading-none tracking-tight text-[#F5F1E8] uppercase sm:text-4xl lg:text-5xl">
            Your Year in Numbers
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowDefs((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#D5FF36] bg-[#151515] px-3.5 py-1.5 font-mono-lore text-[11px] font-bold text-[#D5FF36] transition-colors hover:bg-[#D5FF36] hover:text-[#151515]"
        >
          <Info className="h-3.5 w-3.5" />
          {showDefs ? "Close Notes" : "How Metrics Work"}
        </button>
      </div>

      {/* Collapsible Metric Definitions Overlay */}
      {showDefs ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-30 mt-3 rounded-2xl border-2 border-[#D5FF36] bg-[#151515]/95 p-4 font-mono-lore text-xs text-[#F5F1E8] shadow-[6px_6px_0px_#7957FF]"
        >
          <div className="mb-2 flex items-center justify-between border-b border-[#F5F1E8]/15 pb-2">
            <span className="font-bold text-[#D5FF36]">
              Transparent Calculation Notes
            </span>
            <button
              type="button"
              onClick={() => setShowDefs(false)}
              aria-label="Close metric definitions"
              className="rounded p-0.5 hover:bg-[#F5F1E8]/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            <p>
              <strong className="text-[#D5FF36]">Commits:</strong>{" "}
              {recap.metricDefinitions.commits}
            </p>
            <p>
              <strong className="text-[#FF79B9]">Contributions:</strong>{" "}
              {recap.metricDefinitions.contributions}
            </p>
            <p>
              <strong className="text-[#FF5738]">PRs &amp; Issues:</strong>{" "}
              {recap.metricDefinitions.pullRequests}
            </p>
          </div>
        </motion.div>
      ) : null}

      {/* FULL-BLEED ASYMMETRIC SCRAPBOOK CANVAS */}
      <div className="relative z-10 my-auto grid w-full items-center gap-6 py-4 lg:grid-cols-12 lg:gap-6">
        {/* LEFT COLUMN */}
        <div className="order-2 grid grid-cols-2 items-center gap-4 sm:gap-6 lg:order-1 lg:col-span-3 lg:grid-cols-1 lg:gap-8">
          {/* Custom SVG Folder Illustration for Repositories */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -24, rotate: -4 }}
            animate={{ opacity: 1, x: 0, rotate: -2 }}
            transition={{ duration: 0.45, delay: 0.25 }}
            whileHover={prefersReduced ? undefined : { rotate: 0, scale: 1.04 }}
            className="relative mx-auto w-full max-w-[240px]"
          >
            <svg
              viewBox="0 0 220 190"
              className="w-full drop-shadow-[6px_6px_0px_#FF5738]"
              aria-label={`${recap.totals.repositoriesTouched} repositories explored`}
            >
              <path
                d="M12 22 Q12 10 24 10 L82 10 Q92 10 98 20 L108 32 L198 32 Q210 32 210 44 L210 170 Q210 182 198 182 L24 182 Q12 182 12 170 Z"
                fill="#7957FF"
                stroke="#151515"
                strokeWidth="4"
              />
              <rect
                x="28"
                y="24"
                width="160"
                height="40"
                rx="6"
                fill="#D5FF36"
                stroke="#151515"
                strokeWidth="3"
              />
              <rect
                x="12"
                y="44"
                width="198"
                height="138"
                rx="16"
                fill="#F5F1E8"
                stroke="#151515"
                strokeWidth="4"
              />
            </svg>
            <div className="absolute inset-x-3 top-[30%] flex flex-col items-start px-3 text-[#151515]">
              <span className="font-mono-lore text-[10px] font-bold text-[#7957FF]">
                repos explored
              </span>
              <span className="font-punch text-3xl leading-none sm:text-4xl">
                {repos}
              </span>
              <span className="mt-1 font-display text-[10px] font-bold leading-[1.15] text-[#151515]/85 sm:text-[11px]">
                {repoCaption}
              </span>
            </div>
          </motion.div>

          {/* Die-Cut Sticker for Pull Requests */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20, rotate: 6 }}
            animate={{ opacity: 1, y: 0, rotate: 3 }}
            transition={{ duration: 0.45, delay: 0.38 }}
            whileHover={prefersReduced ? undefined : { rotate: -1, scale: 1.04 }}
            className="relative mx-auto w-full max-w-[235px]"
          >
            <div className="relative rounded-[1.75rem] border-[3px] border-[#151515] bg-[#FF79B9] p-4 sm:p-5 text-[#151515] shadow-[6px_6px_0px_#D5FF36]">
              <div
                aria-hidden="true"
                className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 border-2 border-[#151515] bg-[#D5FF36]"
              />
              <div className="flex items-center justify-between">
                <span className="font-mono-lore text-[11px] font-bold">
                  pull requests
                </span>
                <GitPullRequest className="h-4 w-4 text-[#151515]" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-punch text-4xl leading-none sm:text-5xl">
                  {prs}
                </span>
                <span className="font-display text-xs font-bold leading-tight">
                  shipped &amp; proposed
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CENTERPIECE HERO */}
        <div className="relative order-1 flex flex-col items-center text-center lg:order-2 lg:col-span-6">
          <FloatingDrift
            className="pointer-events-none absolute -top-6 left-2 z-20 hidden h-24 w-24 sm:block"
            yOffset={8}
            rotate={8}
          >
            <StarBurstSticker fill="#FF5738" label="COMMITS" />
          </FloatingDrift>

          <FloatingDrift
            className="pointer-events-none absolute -top-4 right-4 z-20 h-14 w-14 sm:h-16 sm:w-16"
            yOffset={9}
            rotate={-8}
            delay={0.5}
          >
            <PixelCommitSprite color="#7957FF" />
          </FloatingDrift>

          <motion.div
            initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FF5738] px-4 py-1 font-mono-lore text-xs font-bold text-[#F5F1E8] shadow-[3px_3px_0px_#D5FF36]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D5FF36]" />
            your headline stat
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { scale: 0.65, opacity: 0, rotate: -4 }}
            animate={{ scale: 1, opacity: 1, rotate: -1.5 }}
            transition={{
              type: "spring",
              stiffness: 220,
              damping: 16,
              delay: 0.08,
            }}
            className="relative mt-2 select-none"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-2.5 left-2.5 font-punch leading-[0.85] tracking-tighter text-[#FF5738] ${heroSizeClass}`}
            >
              {commits.toLocaleString()}
            </span>
            <span
              className={`relative block font-punch leading-[0.85] tracking-tighter text-[#D5FF36] drop-shadow-[5px_5px_0px_#7957FF] ${heroSizeClass}`}
            >
              {commits.toLocaleString()}
            </span>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
            className="mt-4 max-w-lg rotate-1 rounded-2xl border-[3px] border-[#151515] bg-[#F5F1E8] px-5 py-3 text-[#151515] shadow-[6px_6px_0px_#FF79B9]"
          >
            <p className="font-display text-sm font-bold leading-snug sm:text-lg">
              {commitCaption}
            </p>
          </motion.div>

          <div className="mt-5 w-full max-w-lg rounded-2xl border-2 border-[#F5F1E8]/25 bg-black/55 px-4 py-3">
            <div className="mb-1.5 flex items-center justify-between font-mono-lore text-[10px] text-[#F5F1E8]/75">
              <span>2026 commit cadence</span>
              <span className="text-[#D5FF36]">
                {recap.totals.activeDays} active days
              </span>
            </div>
            <div className="flex h-8 items-end gap-1">
              {miniStrip.map((cell, i) => {
                const heightPct = cell.count === 0 ? 14 : Math.min(100, 25 + cell.level * 18);
                const barColor =
                  cell.level === 4
                    ? "#D5FF36"
                    : cell.level === 3
                    ? "#FF5738"
                    : cell.level === 2
                    ? "#7957FF"
                    : cell.level === 1
                    ? "#FF79B9"
                    : "rgba(245,241,232,0.18)";
                return (
                  <motion.div
                    key={cell.date}
                    initial={prefersReduced ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.25,
                      delay: prefersReduced ? 0 : 0.35 + i * 0.015,
                    }}
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: barColor,
                      transformOrigin: "bottom",
                    }}
                    className="flex-1 rounded-t-sm"
                    title={`${cell.date}: ${cell.count} contributions`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="order-3 grid grid-cols-2 items-center gap-4 sm:gap-6 lg:col-span-3 lg:grid-cols-1 lg:gap-8">
          {/* Comic Burst: Total Contributions */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: 24, rotate: 4 }}
            animate={{ opacity: 1, x: 0, rotate: 2 }}
            transition={{ duration: 0.45, delay: 0.3 }}
            whileHover={prefersReduced ? undefined : { rotate: 0, scale: 1.04 }}
            className="relative mx-auto flex w-full max-w-[240px] flex-col items-center"
          >
            <div className="relative flex h-44 w-48 items-center justify-center sm:h-52 sm:w-56">
              <svg
                viewBox="0 0 200 180"
                className="h-full w-full drop-shadow-[6px_6px_0px_#7957FF]"
                aria-hidden="true"
              >
                <path
                  d="M100 6 L119 30 L154 14 L152 46 L190 50 L172 82 L196 112 L162 126 L168 160 L132 150 L112 174 L92 148 L56 166 L58 134 L18 128 L38 96 L12 66 L48 52 L42 18 L78 30 Z"
                  fill="#D5FF36"
                  stroke="#151515"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center text-[#151515]">
                <span className="font-mono-lore text-[10px] font-bold">
                  contributions
                </span>
                <span className={`font-punch leading-none ${burstSizeClass}`}>
                  {contribs.toLocaleString()}
                </span>
              </div>
            </div>
            <p className="-mt-2 rounded-lg border-2 border-[#151515] bg-[#151515] px-2.5 py-1 text-center font-mono-lore text-[10px] font-bold text-[#D5FF36]">
              The git history doesn&apos;t lie.
            </p>
          </motion.div>

          {/* Ticket Stub: Issues Opened */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: -2 }}
            transition={{ duration: 0.45, delay: 0.44 }}
            whileHover={prefersReduced ? undefined : { rotate: 1, scale: 1.04 }}
            className="relative mx-auto w-full max-w-[235px]"
          >
            <ScribbleArrow
              className="mx-auto mb-1 hidden h-6 w-20 -scale-x-100 lg:block"
              stroke="#D5FF36"
            />
            <div className="relative rounded-2xl border-[3px] border-dashed border-[#151515] bg-[#F5F1E8] p-4 sm:p-5 text-[#151515] shadow-[6px_6px_0px_#FF5738]">
              <div className="flex items-center justify-between">
                <span className="font-mono-lore text-[11px] font-bold text-[#FF5738]">
                  issues opened
                </span>
                <MessageSquareWarning className="h-4 w-4 text-[#151515]" />
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-punch text-4xl leading-none sm:text-5xl">
                  {issues}
                </span>
                <span className="font-display text-xs font-bold leading-tight">
                  bugs &amp; ideas flagged
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Subtle bottom story tag so bottom edge feels composed */}
      <div className="relative z-10 hidden justify-between font-mono-lore text-[10px] text-[#F5F1E8]/45 lg:flex">
        <span>@{recap.user.username} · GitWrapped {recap.year}</span>
        <span>verified activity snapshot · zero productivity scoring</span>
      </div>
    </div>
  );
}
