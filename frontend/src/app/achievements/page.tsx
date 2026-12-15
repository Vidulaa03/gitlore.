"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  CalendarCheck,
  Check,
  Flame,
  FolderGit2,
  GitPullRequest,
  Layers,
  Lock,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { DemoBadge } from "@/components/animations/FloatingElements";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRecapData } from "@/hooks/useRecapData";
import type { AchievementItem, BrandColor } from "@/types/gitlore";

const ACCENT_BG: Record<BrandColor, string> = {
  orange: "bg-[#FF5738] text-[#F5F1E8]",
  lime: "bg-[#D5FF36] text-[#151515]",
  purple: "bg-[#7957FF] text-[#F5F1E8]",
  pink: "bg-[#FF79B9] text-[#151515]",
  black: "bg-[#151515] text-[#F5F1E8]",
  cream: "bg-[#F5F1E8] text-[#151515]",
};

function BadgeIcon({ id }: { id: string }) {
  const cls = "h-4 w-4";
  switch (id) {
    case "touch-grass":
      return <Flame className={cls} />;
    case "serial-starter":
      return <FolderGit2 className={cls} />;
    case "language-commitment-issues":
      return <Layers className={cls} />;
    case "pr-magnet":
    case "open-source-enjoyer":
      return <GitPullRequest className={cls} />;
    case "comeback-kid":
      return <RotateCcw className={cls} />;
    case "consistency-is-key":
      return <CalendarCheck className={cls} />;
    case "main-character-energy":
      return <Trophy className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export default function AchievementsPage() {
  const { recap, source } = useRecapData(2026);
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const unlockedCount = recap.achievements.filter((a) => a.unlocked).length;
  const visible = recap.achievements.filter((a) =>
    filter === "all" ? true : filter === "unlocked" ? a.unlocked : !a.unlocked
  );

  async function shareAchievement(item: AchievementItem) {
    const text = `I unlocked "${item.name}" on GitWrapped 2026 (${item.progressLabel})!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.name, text });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F5F1E8] bg-halftone py-5 sm:py-7">
        <div className="mx-auto w-full max-w-[1600px] space-y-5 px-4 sm:px-8 lg:px-10">
          <header className="flex flex-col justify-between gap-4 border-b-[3px] border-[#151515] pb-4 md:flex-row md:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FF79B9] px-3 py-0.5 font-mono-lore text-[11px] font-bold uppercase">
                  <Award className="h-3.5 w-3.5" />
                  ACHIEVEMENT VAULT
                </span>
                {source === "demo" ? <DemoBadge label="DEMO ACHIEVEMENTS" /> : null}
              </div>
              <h1 className="mt-2 font-punch text-3xl leading-[0.95] uppercase sm:text-5xl">
                {unlockedCount} OF {recap.achievements.length} BADGES EARNED.
              </h1>
              <p className="mt-1.5 font-display text-sm text-[#151515]/80">
                Badges unlock strictly when measurable GitHub criteria are met — never inflated.
              </p>
            </div>

            <div className="flex gap-2">
              {(["all", "unlocked", "locked"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-xl border-2 border-[#151515] px-3.5 py-1.5 font-mono-lore text-xs font-bold uppercase ${
                    filter === tab
                      ? "bg-[#151515] text-[#D5FF36]"
                      : "bg-white text-[#151515]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </header>

          {/* Compact grid so 6 badges (3x2 on desktop) fit cleanly in a single laptop frame */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`lore-card flex flex-col justify-between rounded-2xl p-4 ${
                  item.unlocked
                    ? ACCENT_BG[item.accent]
                    : "bg-[#151515]/10 text-[#151515]/75"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#151515] bg-[#F5F1E8] text-[#151515] shadow-[2px_2px_0px_#151515]">
                      {item.unlocked ? (
                        <BadgeIcon id={item.id} />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                    </div>
                    <span className="rounded-md border-2 border-[#151515] bg-[#F5F1E8] px-2 py-0.5 font-mono-lore text-[10px] font-bold uppercase text-[#151515]">
                      {item.tier} · {item.code}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-punch text-lg leading-tight uppercase">
                    {item.name}
                  </h2>
                  <p className="mt-1 font-display text-xs font-medium leading-snug opacity-90">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3 py-2 text-[#151515]">
                    <div className="font-mono-lore text-[10px] font-bold leading-tight">
                      Criteria: {item.criteria}
                    </div>
                    <div className="mt-0.5 font-mono-lore text-[11px] font-bold text-[#7957FF]">
                      Progress: {item.progressLabel}
                    </div>
                  </div>

                  {item.unlocked ? (
                    <button
                      type="button"
                      onClick={() => shareAchievement(item)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#151515] bg-[#151515] px-3 py-1.5 font-mono-lore text-[11px] font-bold uppercase text-[#D5FF36] hover:opacity-90"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Copied Badge Text
                        </>
                      ) : (
                        <>
                          <Share2 className="h-3.5 w-3.5" />
                          Share Badge
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="rounded-xl border-2 border-dashed border-[#151515]/50 px-3 py-1.5 text-center font-mono-lore text-[11px] font-bold uppercase">
                      Locked — Keep Building
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
