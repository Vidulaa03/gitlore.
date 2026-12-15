"use client";

import { motion, useReducedMotion } from "framer-motion";
import { alignHeatmapWeeks } from "@/lib/contribution-calendar";
import type { HeatmapCell } from "@/types/gitlore";

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#252525] border border-[#F5F1E8]/10",
  1: "bg-[#FF79B9] border border-[#151515]",
  2: "bg-[#7957FF] border border-[#151515]",
  3: "bg-[#FF5738] border border-[#151515]",
  4: "bg-[#D5FF36] border border-[#151515]",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ContributionHeatmap({ cells }: { cells: HeatmapCell[] }) {
  const prefersReduced = useReducedMotion();
  const weeks = alignHeatmapWeeks(cells);
  const year =
    cells.length > 0
      ? cells[Math.floor(cells.length / 2)].date.slice(0, 4)
      : "2026";
  const monthLabels: (string | null)[] = Array(weeks.length).fill(null);

  for (let monthIndex = 0; monthIndex < MONTHS.length; monthIndex += 1) {
    const month = String(monthIndex + 1).padStart(2, "0");
    const weekIndex = weeks.findIndex((week) =>
      week.some((cell) => cell?.date === `${year}-${month}-01`)
    );
    if (weekIndex !== -1) monthLabels[weekIndex] = MONTHS[monthIndex];
  }

  return (
    <div className="lore-card w-full rounded-3xl bg-[#151515] bg-halftone-light p-3.5 sm:p-4 shadow-[6px_6px_0px_#7957FF]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono-lore text-[11px] uppercase text-[#F5F1E8]/85">
        <span className="flex items-center gap-2 font-bold text-[#D5FF36]">
          <span className="inline-block h-2 w-2 rounded-full bg-[#FF5738]" />
          {year} Contribution Heatmap
        </span>
        <span className="flex items-center gap-1.5">
          Less
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={`inline-block h-2.5 w-2.5 rounded-[3px] ${LEVEL_COLORS[lvl]}`}
            />
          ))}
          More
        </span>
      </div>

      {/* Min-width keeps the full calendar readable on small screens. */}
      <div className="w-full overflow-x-auto">
        <div className="min-w-[640px] w-full">
          <div
            className="mb-1 grid font-mono-lore text-[10px] font-bold text-[#F5F1E8]/55"
            style={{
              gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {monthLabels.map((month, index) => (
              <span key={index} style={{ gridColumnStart: index + 1 }}>
                {month}
              </span>
            ))}
          </div>

          <div
            className="grid w-full gap-[3px]"
            style={{
              gridTemplateColumns: `repeat(${Math.max(weeks.length, 1)}, minmax(0, 1fr))`,
            }}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-[3px]">
                {week.map((cell, dIdx) =>
                  cell ? (
                    <motion.div
                      key={cell.date}
                      title={`${cell.date}: ${cell.count} contributions`}
                      initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        duration: 0.2,
                        delay: prefersReduced ? 0 : Math.min(wIdx * 0.01 + dIdx * 0.008, 0.55),
                      }}
                      className={`aspect-square w-full rounded-[3px] ${LEVEL_COLORS[cell.level]}`}
                    />
                  ) : (
                    <div
                      key={`empty-${wIdx}-${dIdx}`}
                      aria-hidden="true"
                      className="aspect-square w-full"
                    />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
