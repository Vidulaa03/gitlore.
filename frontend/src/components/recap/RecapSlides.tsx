"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  ArrowRight,
  Download,
  Flame,
  Gamepad2,
  GitBranch,
  GitPullRequest,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import {
  DemoBadge,
  FloatingDrift,
  PixelCommitSprite,
  ScribbleArrow,
  StarBurstSticker,
} from "@/components/animations/FloatingElements";
import { ArchetypeIllustration } from "@/components/recap/ArchetypeIllustration";
import { ContributionHeatmap } from "@/components/recap/ContributionHeatmap";
import { Slide02YearInNumbers } from "@/components/recap/Slide02YearInNumbers";
import { DeveloperCard } from "@/components/sharing/DeveloperCard";
import { exportDeveloperCardPng, type CardFormat } from "@/lib/card-exporter";
import type { AnnualRecapData } from "@/types/gitlore";

export interface SlideMeta {
  id: number;
  title: string;
  bgClass: string;
  patternClass: string;
  inkClass: string;
  progressFill: string;
}

export const RECAP_SLIDES: SlideMeta[] = [
  { id: 1, title: "Opening", bgClass: "bg-[#7957FF]", patternClass: "bg-grid-dark", inkClass: "text-[#F5F1E8]", progressFill: "#D5FF36" },
  { id: 2, title: "Numbers", bgClass: "bg-[#151515]", patternClass: "bg-halftone-light", inkClass: "text-[#F5F1E8]", progressFill: "#FF5738" },
  { id: 3, title: "Language", bgClass: "bg-[#D5FF36]", patternClass: "bg-halftone", inkClass: "text-[#151515]", progressFill: "#151515" },
  { id: 4, title: "Personality", bgClass: "bg-[#FF5738]", patternClass: "bg-grid-dark", inkClass: "text-[#F5F1E8]", progressFill: "#D5FF36" },
  { id: 5, title: "Peak Era", bgClass: "bg-[#F5F1E8]", patternClass: "bg-grid-paper", inkClass: "text-[#151515]", progressFill: "#7957FF" },
  { id: 6, title: "Main Repo", bgClass: "bg-[#FF79B9]", patternClass: "bg-halftone", inkClass: "text-[#151515]", progressFill: "#151515" },
  { id: 7, title: "Your People", bgClass: "bg-[#7957FF]", patternClass: "bg-halftone-light", inkClass: "text-[#F5F1E8]", progressFill: "#D5FF36" },
  { id: 8, title: "Plot Twist", bgClass: "bg-[#151515]", patternClass: "bg-grid-dark", inkClass: "text-[#F5F1E8]", progressFill: "#FF79B9" },
  { id: 9, title: "Your Card", bgClass: "bg-[#F5F1E8]", patternClass: "bg-halftone", inkClass: "text-[#151515]", progressFill: "#FF5738" },
  { id: 10, title: "Finale", bgClass: "bg-[#D5FF36]", patternClass: "bg-grid-paper", inkClass: "text-[#151515]", progressFill: "#7957FF" },
];

export function fireCelebrationConfetti() {
  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  confetti({
    particleCount: 70,
    spread: 80,
    origin: { y: 0.65 },
    colors: ["#FF5738", "#D5FF36", "#7957FF", "#FF79B9", "#151515"],
  });
}

function Slide01Opening({
  recap,
  onNext,
}: {
  recap: AnnualRecapData;
  onNext: () => void;
}) {
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 text-center sm:px-8 lg:px-12">
      {/* Edge-to-edge floating stickers */}
      <FloatingDrift
        className="pointer-events-none absolute top-4 left-4 hidden h-28 w-28 md:block lg:left-14"
        yOffset={10}
        rotate={10}
      >
        <StarBurstSticker fill="#D5FF36" label={String(recap.year)} />
      </FloatingDrift>

      <FloatingDrift
        className="pointer-events-none absolute right-6 bottom-6 hidden h-24 w-24 md:block lg:right-16"
        yOffset={12}
        rotate={-8}
        delay={0.5}
      >
        <StarBurstSticker fill="#FF79B9" label="UNWRAP" />
      </FloatingDrift>

      <FloatingDrift
        className="pointer-events-none absolute top-10 right-8 hidden h-16 w-16 sm:block lg:right-24"
        yOffset={8}
        rotate={6}
        delay={0.3}
      >
        <PixelCommitSprite color="#FF5738" />
      </FloatingDrift>

      <FloatingDrift className="mb-4 h-20 w-20 md:hidden" yOffset={8} rotate={8}>
        <StarBurstSticker fill="#D5FF36" label={String(recap.year)} />
      </FloatingDrift>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        {recap.isDemo ? <DemoBadge label="DEMO STORY PREVIEW" /> : null}
        <span className="-rotate-2 rounded-xl border-2 border-[#151515] bg-[#151515] px-3.5 py-1 font-mono-lore text-xs font-bold text-[#D5FF36] shadow-[3px_3px_0px_#FF79B9]">
          @{recap.user.username} · {recap.totals.activeDays} active days
        </span>
      </div>

      <motion.h1
        initial={prefersReduced ? false : { scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 mt-6 font-punch text-6xl leading-[0.86] tracking-tight uppercase sm:text-8xl lg:text-[7.5rem]"
      >
        YOUR {recap.year}
        <br />
        <span className="mt-2 inline-block -rotate-2 rounded-3xl border-[4px] border-[#151515] bg-[#D5FF36] px-6 py-2 text-[#151515] shadow-[10px_10px_0px_#151515]">
          IN CODE.
        </span>
      </motion.h1>

      <motion.p
        initial={prefersReduced ? false : { y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.08 }}
        className="relative z-10 mt-7 -rotate-1 rounded-2xl border-[3px] border-[#151515] bg-[#FF79B9] px-5 py-2 font-display text-lg font-bold uppercase tracking-wide text-[#151515] shadow-[5px_5px_0px_#151515] sm:text-2xl"
      >
        AND WHAT A YEAR IT WAS.
      </motion.p>

      <button
        type="button"
        onClick={onNext}
        className="lore-btn relative z-10 mt-9 inline-flex items-center gap-3 rounded-2xl bg-[#FF5738] px-9 py-4 font-punch text-lg uppercase text-[#F5F1E8] sm:text-xl"
      >
        REVEAL MY STORY
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}

function Slide03Language({ recap }: { recap: AnnualRecapData }) {
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-2 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="-rotate-1 rounded-lg border-2 border-[#151515] bg-[#151515] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#D5FF36]">
          slide 03 · mother tongue
        </span>
        <span className="font-mono-lore text-xs font-bold text-[#151515]/75">
          {recap.languages.length} languages spotted in {recap.year}
        </span>
      </div>

      <div className="my-auto grid w-full items-center gap-8 py-4 lg:grid-cols-12">
        {/* Left: Giant Editorial Stamp + Percentage Burst */}
        <div className="relative space-y-5 lg:col-span-6">
          <div className="font-punch text-3xl uppercase sm:text-5xl">
            YOU SPOKE...
          </div>

          <div className="relative flex flex-wrap items-center gap-5">
            <motion.div
              initial={prefersReduced ? false : { rotate: -4, scale: 0.9 }}
              animate={{ rotate: -1.5, scale: 1 }}
              transition={{ type: "spring", stiffness: 220 }}
              className="inline-block rounded-3xl border-[4px] border-[#151515] bg-[#151515] px-6 py-4 font-punch text-4xl uppercase text-[#D5FF36] shadow-[10px_10px_0px_#FF5738] sm:text-6xl xl:text-7xl"
            >
              {recap.topLanguage.name}
            </motion.div>

            <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
              <StarBurstSticker
                fill="#FF79B9"
                label={`${recap.topLanguage.percentage.toFixed(1)}%`}
              />
            </div>
          </div>

          <div className="max-w-xl rotate-1 rounded-2xl border-[3px] border-[#151515] bg-[#F5F1E8] p-5 shadow-[6px_6px_0px_#7957FF]">
            <p className="font-display text-lg font-bold leading-snug sm:text-2xl">
              &ldquo;{recap.topLanguage.quips}&rdquo;
            </p>
          </div>
        </div>

        {/* Right: Scrapbook Language Mixtape Bars */}
        <div className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-5 sm:p-7 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#151515]/15 pb-3">
            <span className="font-punch text-lg uppercase">Your Stack Mixtape</span>
            <span className="rounded-md bg-[#7957FF] px-2.5 py-1 font-mono-lore text-[11px] font-bold text-[#F5F1E8]">
              BYTE SHARE
            </span>
          </div>

          <div className="space-y-3.5">
            {recap.languages.slice(0, 5).map((lang, idx) => (
              <div key={lang.name} className="space-y-1.5">
                <div className="flex items-center justify-between font-mono-lore text-xs font-bold">
                  <span className="flex items-center gap-2">
                    <span className="rounded bg-[#151515] px-1.5 py-0.5 text-[10px] text-[#D5FF36]">
                      0{idx + 1}
                    </span>
                    <span className="text-sm">{lang.name}</span>
                    <span className="text-[#151515]/60">({lang.repoCount} repos)</span>
                  </span>
                  <span className="font-punch text-sm">{lang.percentage.toFixed(1)}%</span>
                </div>
                <div className="h-7 w-full overflow-hidden rounded-xl border-2 border-[#151515] bg-white">
                  <motion.div
                    initial={prefersReduced ? false : { width: 0 }}
                    animate={{ width: `${Math.max(lang.percentage, 5)}%` }}
                    transition={{ duration: 0.65, delay: idx * 0.08 }}
                    className="h-full border-r-2 border-[#151515]"
                    style={{ backgroundColor: lang.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="hidden justify-between font-mono-lore text-[10px] text-[#151515]/65 lg:flex">
        <span>@{recap.user.username} · top language breakdown</span>
        <span>calculated from accessible non-fork repositories</span>
      </div>
    </div>
  );
}

function Slide04Personality({ recap }: { recap: AnnualRecapData }) {
  const { personality } = recap;
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-2 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="-rotate-1 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3.5 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515] shadow-[3px_3px_0px_#151515]">
          slide 04 · your developer archetype
        </span>
        {personality.hybridTitle ? (
          <span className="rotate-1 rounded-lg border-2 border-[#151515] bg-[#151515] px-3 py-1 font-mono-lore text-xs font-bold text-[#FF79B9]">
            HYBRID UNLOCKED
          </span>
        ) : null}
      </div>

      <div className="my-auto grid w-full items-center gap-6 py-2 lg:grid-cols-12">
        {/* Left: Character Frame + Floating Badges */}
        <div className="relative flex flex-col items-center lg:col-span-5">
          <FloatingDrift
            className="pointer-events-none absolute -top-4 left-4 hidden h-20 w-20 sm:block"
            yOffset={8}
            rotate={8}
          >
            <StarBurstSticker fill="#D5FF36" label="WRAPPED" />
          </FloatingDrift>
          <div className="lore-card-lg -rotate-2 rounded-[2.25rem] bg-[#151515] p-5 sm:p-6">
            <ArchetypeIllustration archetype={personality.primary} />
            <div className="mt-3 rounded-xl border-2 border-[#D5FF36] bg-[#7957FF] px-4 py-1.5 text-center font-mono-lore text-xs font-bold text-[#F5F1E8]">
              @{recap.user.username} · {recap.year} EDITION
            </div>
          </div>
        </div>

        {/* Right: Oversized Archetype Spread + Tilted Evidence Tags */}
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-punch text-3xl leading-[0.9] uppercase sm:text-5xl xl:text-6xl">
            {personality.hybridTitle ?? personality.title}
          </h2>

          <div className="inline-block rotate-1 rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] px-5 py-3 text-[#151515] shadow-[6px_6px_0px_#151515]">
            <p className="font-display text-lg font-bold sm:text-xl">
              &ldquo;{personality.tagline}&rdquo;
            </p>
          </div>

          <p className="max-w-2xl font-display text-base leading-relaxed text-[#F5F1E8]/95 sm:text-lg">
            {personality.description}
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {personality.evidence.map((ev, idx) => (
              <div
                key={ev.signal}
                className={`lore-card rounded-2xl bg-[#F5F1E8] p-4 text-[#151515] ${
                  idx === 1 ? "rotate-1" : "-rotate-1"
                }`}
              >
                <div className="font-mono-lore text-[10px] font-bold uppercase text-[#7957FF]">
                  {ev.signal}
                </div>
                <div className="mt-1 font-display text-sm font-bold">{ev.value}</div>
              </div>
            ))}
          </div>

          <p className="font-mono-lore text-[11px] text-[#F5F1E8]/85">
            Note: {personality.disclaimer}
          </p>
        </div>
      </div>

      <div className="hidden justify-between font-mono-lore text-[10px] text-[#F5F1E8]/70 lg:flex">
        <span>rule-based classification · transparent evidence</span>
        <span>never claims productivity or skill level</span>
      </div>
    </div>
  );
}

function Slide05PeakEra({ recap }: { recap: AnnualRecapData }) {
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-1 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="-rotate-1 inline-block rounded-lg border-2 border-[#151515] bg-[#7957FF] px-3 py-0.5 font-mono-lore text-xs font-bold uppercase text-[#F5F1E8]">
            slide 05 · your peak era
          </span>
          <h2 className="mt-1.5 font-punch text-3xl leading-none uppercase sm:text-4xl lg:text-5xl">
            {recap.peakMonth} WAS UNSTOPPABLE.
          </h2>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="-rotate-2 rounded-xl border-[3px] border-[#151515] bg-[#D5FF36] px-3.5 py-1.5 font-mono-lore text-xs font-bold shadow-[4px_4px_0px_#151515]">
            PEAK DAY: {recap.peakWeekday.toUpperCase()}
          </div>
          {recap.totals.longestStreakDays !== null ? (
            <div className="rotate-1 rounded-xl border-[3px] border-[#151515] bg-[#FF5738] px-3.5 py-1.5 font-mono-lore text-xs font-bold text-[#F5F1E8] shadow-[4px_4px_0px_#151515]">
              STREAK: {recap.totals.longestStreakDays} UTC DAYS
            </div>
          ) : null}
        </div>
      </div>

      <div className="my-auto space-y-2.5 py-1.5">
        <div className="grid gap-3.5 lg:grid-cols-12">
          <div className="lore-card rounded-3xl bg-white p-3.5 sm:p-4 lg:col-span-7">
            <div className="mb-1.5 flex items-center justify-between font-mono-lore text-xs font-bold uppercase text-[#151515]">
              <span>Monthly Contributions</span>
              <span className="rounded bg-[#D5FF36] px-2 py-0.5">Peak: {recap.peakMonth}</span>
            </div>
            <div className="h-32 w-full sm:h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recap.monthlyActivity}>
                  <XAxis
                    dataKey="month"
                    interval={0}
                    tick={{ fill: "#151515", fontSize: 10, fontWeight: 700 }}
                    axisLine={{ stroke: "#151515" }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#151515",
                      color: "#F5F1E8",
                      border: "2px solid #D5FF36",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="contributions" fill="#7957FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lore-card rounded-3xl bg-[#151515] p-3.5 sm:p-4 text-[#F5F1E8] lg:col-span-5">
            <div className="mb-2 flex items-center justify-between font-mono-lore text-xs font-bold uppercase text-[#D5FF36]">
              <span>Day-of-Week Rhythm</span>
              <span className="text-[#FF79B9]">{recap.peakWeekday}</span>
            </div>
            <div className="space-y-1.5">
              {recap.weekdayActivity.map((d) => {
                const max = Math.max(...recap.weekdayActivity.map((x) => x.contributions), 1);
                const pct = Math.round((d.contributions / max) * 100);
                return (
                  <div key={d.day} className="flex items-center gap-2.5 font-mono-lore text-xs">
                    <span className="w-8 font-bold">{d.day}</span>
                    <div className="h-3.5 flex-1 overflow-hidden rounded-md bg-[#F5F1E8]/15">
                      <div
                        className="h-full bg-[#FF79B9]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-bold text-[#D5FF36]">{d.contributions}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <ContributionHeatmap cells={recap.heatmap} />
      </div>

      <div className="hidden justify-between font-mono-lore text-[10px] text-[#151515]/60 lg:flex">
        <span>calendar dates aligned to UTC</span>
        <span>never infers coding hours from commit timestamps</span>
      </div>
    </div>
  );
}

function Slide06MainRepo({ recap }: { recap: AnnualRecapData }) {
  const repo = recap.mainCharacterRepo;
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-2 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="-rotate-1 rounded-lg border-2 border-[#151515] bg-[#151515] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#D5FF36]">
          slide 06 · starring role
        </span>
        <span className="rounded-lg border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-xs font-bold">
          {repo.isPrivate ? "PRIVATE REPOSITORY" : "PUBLIC REPOSITORY"}
        </span>
      </div>

      <div className="my-auto grid w-full items-center gap-8 py-4 lg:grid-cols-12">
        {/* Left: Giant Movie Poster Billboard */}
        <motion.div
          initial={prefersReduced ? false : { rotate: -2, scale: 0.95 }}
          animate={{ rotate: -1, scale: 1 }}
          transition={{ type: "spring", stiffness: 220 }}
          className="lore-card-lg relative rounded-[2rem] bg-[#151515] p-6 text-[#F5F1E8] sm:p-9 lg:col-span-8"
        >
          <FloatingDrift
            className="pointer-events-none absolute -top-6 -right-4 hidden h-20 w-20 sm:block"
            yOffset={7}
            rotate={10}
          >
            <StarBurstSticker fill="#D5FF36" label="STAR" />
          </FloatingDrift>

          <span className="inline-flex items-center gap-2 rounded-full bg-[#D5FF36] px-3.5 py-1 font-mono-lore text-xs font-bold text-[#151515]">
            <GitBranch className="h-3.5 w-3.5" />
            {repo.primaryLanguage}
          </span>

          <h2 className="mt-4 font-mono-lore text-xs uppercase tracking-widest text-[#FF79B9]">
            YOUR MAIN CHARACTER REPOSITORY
          </h2>
          <h3 className="mt-2 break-all font-punch text-4xl leading-none text-[#D5FF36] sm:text-6xl xl:text-7xl">
            {repo.name}
          </h3>
          <p className="mt-2 font-mono-lore text-xs text-[#F5F1E8]/65">{repo.fullName}</p>
          <p className="mt-5 max-w-2xl font-display text-lg text-[#F5F1E8]/90 sm:text-xl">
            {repo.description}
          </p>
        </motion.div>

        {/* Right: 3 Distinct Sticker / Ticket Callouts */}
        <div className="grid grid-cols-3 gap-3 lg:col-span-4 lg:grid-cols-1 lg:gap-5">
          <div className="lore-card -rotate-2 rounded-2xl bg-[#FF5738] p-4 sm:p-5 text-[#F5F1E8]">
            <div className="font-mono-lore text-[11px] uppercase">Commits</div>
            <div className="mt-1 font-punch text-3xl sm:text-5xl">{repo.commits}</div>
          </div>
          <div className="lore-card rotate-2 rounded-2xl bg-[#7957FF] p-4 sm:p-5 text-[#F5F1E8]">
            <div className="font-mono-lore text-[11px] uppercase">Pull Requests</div>
            <div className="mt-1 font-punch text-3xl sm:text-5xl">{repo.pullRequests}</div>
          </div>
          <div className="lore-card -rotate-1 rounded-2xl bg-[#D5FF36] p-4 sm:p-5 text-[#151515]">
            <div className="flex items-center gap-1 font-mono-lore text-[11px] uppercase">
              <Star className="h-3.5 w-3.5" /> Stars
            </div>
            <div className="mt-1 font-punch text-3xl sm:text-5xl">{repo.stars}</div>
          </div>
        </div>
      </div>

      <div className="hidden justify-between font-mono-lore text-[10px] text-[#151515]/70 lg:flex">
        <span>@{recap.user.username} · highest measured repository activity</span>
        <span>now playing in {recap.year}</span>
      </div>
    </div>
  );
}

function Slide07People({ recap }: { recap: AnnualRecapData }) {
  const hasCollaborators = recap.collaborators.length > 0;
  return (
    <div className="relative flex w-full flex-1 flex-col justify-between px-4 py-2 sm:px-8 lg:px-12">
      <div>
        <span className="-rotate-1 inline-block rounded-lg border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515]">
          slide 07 · your people
        </span>
        <h2 className="mt-2 font-punch text-3xl uppercase sm:text-5xl lg:text-6xl">
          CO-STARS &amp; COMMUNITY
        </h2>
      </div>

      <div className="my-auto grid w-full items-center gap-6 py-4 lg:grid-cols-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
          <div className="lore-card -rotate-1 rounded-3xl bg-[#D5FF36] p-6 text-[#151515]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <GitPullRequest className="h-4 w-4" />
              OPEN-SOURCE PULL REQUESTS
            </div>
            <div className="mt-2 font-punch text-5xl sm:text-6xl">{recap.openSourcePrCount}</div>
            <p className="mt-2 font-display text-sm font-medium">
              Public community contributions shipped outside your personal repos.
            </p>
          </div>

          <div className="lore-card rotate-1 rounded-3xl bg-[#151515] p-6 text-[#F5F1E8]">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase text-[#FF79B9]">
              <Users className="h-4 w-4" />
              SHARED CODEBASE ALLIES
            </div>
            <div className="mt-2 font-punch text-5xl text-[#D5FF36] sm:text-6xl">
              {recap.collaborators.length}
            </div>
            <p className="mt-2 font-display text-sm text-[#F5F1E8]/80">
              Frequent public PR &amp; issue collaborators observed in {recap.year}.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6">
          {hasCollaborators ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {recap.collaborators.map((c, idx) => (
                <div
                  key={c.username}
                  className={`lore-card rounded-2xl bg-[#F5F1E8] p-5 text-[#151515] ${
                    idx % 2 === 0 ? "rotate-1" : "-rotate-1"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-punch text-xl text-[#7957FF]">
                      @{c.username}
                    </span>
                    <span className="rounded-md bg-[#D5FF36] px-2.5 py-0.5 font-mono-lore text-xs font-bold">
                      {c.interactions} interactions
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between font-display text-sm font-bold">
                    <span>{c.roleLabel}</span>
                    <span className="font-mono-lore text-xs text-[#151515]/70">
                      {c.sharedRepos} shared repos
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="lore-card-lg rotate-1 rounded-3xl bg-[#FF79B9] p-8 text-[#151515]">
              <span className="rounded bg-[#151515] px-2.5 py-1 font-mono-lore text-xs font-bold text-[#D5FF36]">
                SOLO MODE
              </span>
              <h3 className="mt-4 font-punch text-3xl uppercase">
                ONE-PERSON STUDIO ENERGY.
              </h3>
              <p className="mt-2 font-display text-base font-medium">
                No external PR co-authors detected in accessible repositories — you
                carried the commit log yourself.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="hidden justify-between font-mono-lore text-[10px] text-[#F5F1E8]/60 lg:flex">
        <span>respects collaborator privacy</span>
        <span>only public or explicitly accessible repo interactions shown</span>
      </div>
    </div>
  );
}

function Slide08PlotTwist({ recap }: { recap: AnnualRecapData }) {
  const prefersReduced = useReducedMotion();
  return (
    <div className="relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 text-center sm:px-8 lg:px-12">
      <FloatingDrift
        className="pointer-events-none absolute top-6 left-8 hidden h-24 w-24 md:block"
        yOffset={10}
        rotate={-10}
      >
        <StarBurstSticker fill="#FF79B9" label="TWIST!" />
      </FloatingDrift>

      <FloatingDrift
        className="pointer-events-none absolute right-10 bottom-8 hidden h-16 w-16 md:block"
        yOffset={8}
        rotate={8}
        delay={0.4}
      >
        <PixelCommitSprite color="#D5FF36" />
      </FloatingDrift>

      <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FF79B9] bg-[#151515] px-4 py-1.5 font-mono-lore text-xs font-bold uppercase text-[#FF79B9] shadow-[4px_4px_0px_#7957FF]">
        <Zap className="h-4 w-4" />
        slide 08 · breaking plot twist
      </div>

      <motion.h2
        initial={prefersReduced ? false : { skewX: -8, opacity: 0 }}
        animate={{ skewX: 0, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="mt-6 max-w-5xl font-punch text-5xl leading-[0.88] uppercase text-[#D5FF36] sm:text-7xl lg:text-8xl"
      >
        {recap.plotTwist.headline}
      </motion.h2>

      <div className="mt-7 inline-block -rotate-2 rounded-3xl border-[3px] border-[#F5F1E8] bg-[#FF5738] px-8 py-4 font-punch text-2xl text-[#F5F1E8] shadow-[8px_8px_0px_#D5FF36] sm:text-4xl">
        {recap.plotTwist.metricLabel}: {recap.plotTwist.metricValue}
      </div>

      <div className="mt-7 max-w-3xl rotate-1 rounded-2xl border-2 border-[#D5FF36] bg-[#7957FF]/25 p-5 sm:p-6">
        <p className="font-display text-lg leading-relaxed text-[#F5F1E8] sm:text-2xl">
          {recap.plotTwist.detail}
        </p>
      </div>
    </div>
  );
}

function Slide09Card({ recap }: { recap: AnnualRecapData }) {
  const [format, setFormat] = useState<CardFormat>("story");
  const [showUsername, setShowUsername] = useState(true);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      const blob = await exportDeveloperCardPng(recap, {
        format,
        showUsername,
        accentTheme: "purple",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gitwrapped-${recap.year}-${format}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="relative flex w-full flex-1 flex-col justify-center px-4 py-2 sm:px-8 lg:px-12">
      <div className="grid w-full items-center gap-8 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-md lg:col-span-6">
          <DeveloperCard recap={recap} showUsername={showUsername} compact />
        </div>

        <div className="space-y-5 lg:col-span-6">
          <span className="-rotate-1 inline-block rounded-lg border-2 border-[#151515] bg-[#FF5738] px-3 py-1 font-mono-lore text-xs font-bold uppercase text-[#F5F1E8]">
            slide 09 · your developer card
          </span>
          <h2 className="font-punch text-4xl leading-none uppercase sm:text-6xl">
            CLAIM YOUR DEVELOPER ID.
          </h2>
          <p className="max-w-lg font-display text-base text-[#151515]/85 sm:text-lg">
            Hover or tilt your card. Pick an export format and download a crisp PNG,
            or open the studio for your Starter Pack and 6-Slide Carousel.
          </p>

          <div className="flex flex-wrap gap-2">
            {(["story", "square", "linkedin"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`rounded-xl border-2 border-[#151515] px-4 py-2 font-mono-lore text-xs font-bold uppercase ${
                  format === fmt ? "bg-[#D5FF36]" : "bg-white"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 font-mono-lore text-xs font-bold">
            <input
              type="checkbox"
              checked={showUsername}
              onChange={(e) => setShowUsername(e.target.checked)}
              className="h-4 w-4 accent-[#7957FF]"
            />
            Include GitHub username (@{recap.user.username})
          </label>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-3.5 font-punch text-sm uppercase text-[#F5F1E8]"
            >
              <Download className="h-4 w-4" />
              {downloading ? "Rendering PNG..." : "Download PNG"}
            </button>
            <Link
              href="/profile"
              className="lore-btn inline-flex items-center gap-2 rounded-2xl bg-[#151515] px-6 py-3.5 font-display text-sm font-bold uppercase text-[#D5FF36]"
            >
              Starter Pack &amp; 6-Slide Carousel →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Slide10Finale({
  recap,
  onReplay,
}: {
  recap: AnnualRecapData;
  onReplay: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl = `${window.location.origin}/profile`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `My ${recap.year} GitWrapped Recap`,
          text: `I got ${recap.personality.title} on GitWrapped (${recap.totals.commits} commits in ${recap.year})!`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-4 py-4 text-center sm:px-8 lg:px-12">
      <FloatingDrift
        className="pointer-events-none absolute top-6 left-6 hidden h-24 w-24 md:block lg:left-16"
        yOffset={10}
        rotate={10}
      >
        <StarBurstSticker fill="#FF79B9" label="GG!" />
      </FloatingDrift>
      <FloatingDrift
        className="pointer-events-none absolute right-6 bottom-6 hidden h-24 w-24 md:block lg:right-16"
        yOffset={10}
        rotate={-8}
        delay={0.4}
      >
        <StarBurstSticker fill="#7957FF" label={String(recap.year)} />
      </FloatingDrift>

      <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#FF79B9] px-4 py-1 font-mono-lore text-xs font-bold uppercase shadow-[3px_3px_0px_#151515]">
        <Sparkles className="h-3.5 w-3.5" />
        slide 10 · finale
      </div>

      <h2 className="mt-5 font-punch text-5xl leading-[0.88] uppercase sm:text-7xl lg:text-8xl">
        THAT&apos;S A{" "}
        <span className="inline-block rotate-2 rounded-3xl border-[4px] border-[#151515] bg-[#7957FF] px-5 py-1.5 text-[#F5F1E8] shadow-[8px_8px_0px_#151515]">
          WRAP.
        </span>
      </h2>

      <p className="mt-5 font-display text-xl font-bold sm:text-3xl">
        Your code. Your chaos. Your year.
      </p>

      <div className="mt-8 grid w-full max-w-3xl gap-3.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleShare}
          className="lore-btn flex items-center justify-center gap-2 rounded-2xl bg-[#FF5738] px-6 py-4 font-punch text-sm uppercase text-[#F5F1E8]"
        >
          <Share2 className="h-4 w-4" />
          {copied ? "Link Copied!" : "Share Your Recap"}
        </button>

        <Link
          href="/profile"
          className="lore-btn flex items-center justify-center gap-2 rounded-2xl bg-[#151515] px-6 py-4 font-punch text-sm uppercase text-[#D5FF36]"
        >
          <Download className="h-4 w-4" />
          Starter Pack &amp; Cards
        </Link>

        <button
          type="button"
          onClick={onReplay}
          className="lore-btn flex items-center justify-center gap-2 rounded-2xl bg-[#F5F1E8] px-6 py-4 font-display text-sm font-bold uppercase text-[#151515]"
        >
          <RotateCcw className="h-4 w-4" />
          Replay Experience
        </button>

        <Link
          href="/arcade"
          className="lore-btn flex items-center justify-center gap-2 rounded-2xl bg-[#FF79B9] px-6 py-4 font-punch text-sm uppercase text-[#151515]"
        >
          <Gamepad2 className="h-4 w-4" />
          Enter 5-Game Arcade
        </Link>
      </div>

      <div className="mt-6 flex items-center gap-2 font-mono-lore text-xs font-bold">
        <Flame className="h-4 w-4 text-[#FF5738]" />
        Play Commit or Cap?, Who Coded It?, Debug This Mess, The Merge Conflict &amp; Build in 60 next!
      </div>
    </div>
  );
}

export function renderRecapSlide(
  index: number,
  recap: AnnualRecapData,
  actions: { onNext: () => void; onReplay: () => void }
) {
  switch (index) {
    case 0:
      return <Slide01Opening recap={recap} onNext={actions.onNext} />;
    case 1:
      return <Slide02YearInNumbers recap={recap} />;
    case 2:
      return <Slide03Language recap={recap} />;
    case 3:
      return <Slide04Personality recap={recap} />;
    case 4:
      return <Slide05PeakEra recap={recap} />;
    case 5:
      return <Slide06MainRepo recap={recap} />;
    case 6:
      return <Slide07People recap={recap} />;
    case 7:
      return <Slide08PlotTwist recap={recap} />;
    case 8:
      return <Slide09Card recap={recap} />;
    case 9:
    default:
      return <Slide10Finale recap={recap} onReplay={actions.onReplay} />;
  }
}
