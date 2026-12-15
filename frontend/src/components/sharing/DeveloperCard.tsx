"use client";

import { useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GitBranch, Sparkles, Terminal } from "lucide-react";
import type { AnnualRecapData } from "@/types/gitlore";

export function DeveloperCard({
  recap,
  showUsername = true,
  accentTheme = "purple",
  compact = false,
}: {
  recap: AnnualRecapData;
  showUsername?: boolean;
  accentTheme?: "orange" | "purple" | "lime" | "pink";
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const themeBg = {
    orange: "bg-[#FF5738]",
    purple: "bg-[#7957FF]",
    lime: "bg-[#D5FF36]",
    pink: "bg-[#FF79B9]",
  }[accentTheme];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 12).toFixed(2)),
      ry: Number((px * 12).toFixed(2)),
    });
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      style={{ transformPerspective: 1000 }}
      className={`lore-card-lg relative overflow-hidden rounded-3xl ${themeBg} p-4 sm:p-5`}
    >
      <div className="rounded-2xl border-[3px] border-[#151515] bg-[#F5F1E8] text-[#151515]">
        {/* Card header */}
        <div className="flex items-center justify-between border-b-[3px] border-[#151515] bg-[#151515] px-5 py-3 text-[#F5F1E8]">
          <span className="font-punch text-lg tracking-tight text-[#D5FF36]">
            gitwrapped.
          </span>
          <span className="font-mono-lore text-xs font-bold uppercase">
            {recap.year} {recap.isDemo ? "· SAMPLE" : "· VERIFIED"}
          </span>
        </div>

        <div className={compact ? "p-4 space-y-3" : "p-5 sm:p-6 space-y-4"}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-lore text-xs font-bold uppercase tracking-wider text-[#151515]/75">
              {showUsername ? `@${recap.user.username}` : "ANONYMOUS BUILDER"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-2.5 py-0.5 font-mono-lore text-[10px] font-bold">
              <Sparkles className="h-3 w-3" />
              {recap.totals.activeDays} ACTIVE DAYS
            </span>
          </div>

          <div className="rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] p-4 shadow-[4px_4px_0px_#151515]">
            <div className="flex items-center justify-between">
              <span className="font-mono-lore text-[10px] font-bold uppercase tracking-widest">
                DEVELOPER ARCHETYPE
              </span>
              <Terminal className="h-4 w-4" />
            </div>
            <h3 className="mt-1 font-punch text-2xl leading-none uppercase sm:text-3xl">
              {recap.personality.title}
            </h3>
            <p className="mt-2 font-display text-xs font-semibold leading-snug text-[#151515]/85 sm:text-sm">
              {recap.personality.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border-2 border-[#151515] bg-[#FF5738] p-3 text-[#F5F1E8]">
              <div className="font-mono-lore text-[10px] uppercase">Commits</div>
              <div className="font-punch text-2xl">
                {recap.totals.commits.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#151515] bg-[#7957FF] p-3 text-[#F5F1E8]">
              <div className="font-mono-lore text-[10px] uppercase">Top Lang</div>
              <div className="font-punch text-sm leading-tight sm:text-base lg:text-xl">
                {recap.topLanguage.name}
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#151515] bg-[#FF79B9] p-3 text-[#151515]">
              <div className="font-mono-lore text-[10px] uppercase">Repos</div>
              <div className="font-punch text-2xl">
                {recap.totals.repositoriesTouched}
              </div>
            </div>
            <div className="rounded-xl border-2 border-[#151515] bg-[#151515] p-3 text-[#D5FF36]">
              <div className="font-mono-lore text-[10px] uppercase">Peak Month</div>
              <div className="font-punch text-sm leading-tight sm:text-base lg:text-xl">
                {recap.peakMonth}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border-2 border-[#151515] bg-white px-3 py-2 font-mono-lore text-xs font-bold">
            <span className="flex items-center gap-1.5 truncate">
              <GitBranch className="h-3.5 w-3.5 text-[#7957FF]" />
              {recap.mainCharacterRepo.name}
            </span>
            <span className="text-[#FF5738]">
              {recap.mainCharacterRepo.commits} commits
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
