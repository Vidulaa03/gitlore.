"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Award, Flame, Gamepad2, IdCard, Sparkles, TrendingUp } from "lucide-react";
import { DemoBadge } from "@/components/animations/FloatingElements";
import { DEMO_RECAP_DATA } from "@/lib/demo-data";

export function FeaturePreviewSection() {
  return (
    <section className="border-b-[3px] border-[#151515] bg-[#F5F1E8] bg-halftone py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <DemoBadge label="ILLUSTRATIVE SAMPLE DATA" />
            <h2 className="mt-4 font-punch text-4xl leading-[0.95] uppercase sm:text-6xl">
              MORE THAN CHARTS.
              <br />
              <span className="inline-block -rotate-1 bg-[#FF79B9] px-3 py-0.5 border-[3px] border-[#151515] shadow-[4px_4px_0px_#151515]">
                IT&apos;S A WHOLE ERA.
              </span>
            </h2>
          </div>
          <Link
            href="/recap"
            className="lore-btn rounded-xl bg-[#D5FF36] px-5 py-3 font-display text-sm font-bold uppercase text-[#151515]"
          >
            Launch Interactive Demo →
          </Link>
        </div>

        {/* Expressive Bento Collage (asymmetric sizes, distinct colours) */}
        <div className="mt-12 grid gap-6 md:grid-cols-12">
          {/* 1. Developer Personalities (7 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="lore-card flex flex-col justify-between rounded-3xl bg-[#FF5738] p-7 text-[#F5F1E8] md:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#151515] px-3 py-1 font-mono-lore text-xs font-bold text-[#D5FF36]">
                  <Sparkles className="h-3.5 w-3.5" />
                  PERSONALITY ENGINE
                </span>
                <span className="font-mono-lore text-xs font-bold uppercase">
                  7 Archetypes + Hybrids
                </span>
              </div>
              <h3 className="mt-5 font-punch text-3xl uppercase sm:text-4xl">
                {DEMO_RECAP_DATA.personality.hybridTitle}
              </h3>
              <p className="mt-2 max-w-xl font-display text-base text-[#F5F1E8]/95">
                {DEMO_RECAP_DATA.personality.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "THE SIDE QUEST ADDICT",
                "THE MASTER BUILDER",
                "THE 2 AM CLUB",
                "THE GROUP PROJECT SURVIVOR",
                "THE LANGUAGE HOPPER",
                "THE FIX-IT FREAK",
                "THE ONE-PERSON ARMY",
              ].map((role) => (
                <span
                  key={role}
                  className="rounded-lg border-2 border-[#151515] bg-[#F5F1E8] px-2.5 py-1 font-mono-lore text-[11px] font-bold text-[#151515]"
                >
                  {role}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 2. Coding Statistics (5 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="lore-card flex flex-col justify-between rounded-3xl bg-[#D5FF36] p-7 text-[#151515] md:col-span-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-xs font-bold">
                  <TrendingUp className="h-3.5 w-3.5" />
                  TRANSPARENT STATS
                </span>
                <span className="font-mono-lore text-xs font-bold">SAMPLE 2026</span>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                  <div className="font-mono-lore text-xs uppercase text-[#151515]/70">
                    Commits
                  </div>
                  <div className="font-punch text-3xl">1,248</div>
                </div>
                <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                  <div className="font-mono-lore text-xs uppercase text-[#151515]/70">
                    Active Repos
                  </div>
                  <div className="font-punch text-3xl">27</div>
                </div>
                <div className="rounded-2xl border-2 border-[#151515] bg-[#151515] p-4 text-[#F5F1E8]">
                  <div className="font-mono-lore text-xs uppercase text-[#FF79B9]">
                    Top Language
                  </div>
                  <div className="font-punch text-2xl">TypeScript</div>
                </div>
                <div className="rounded-2xl border-2 border-[#151515] bg-[#7957FF] p-4 text-[#F5F1E8]">
                  <div className="font-mono-lore text-xs uppercase text-[#D5FF36]">
                    Peak Month
                  </div>
                  <div className="font-punch text-2xl">October</div>
                </div>
              </div>
            </div>

            <p className="mt-4 font-mono-lore text-xs text-[#151515]/80">
              Clearly separates commits, contributions, PRs &amp; issues. Never
              guesses hours worked.
            </p>
          </motion.div>

          {/* 3. Interactive Mini-Games (4 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="lore-card flex flex-col justify-between rounded-3xl bg-[#7957FF] p-7 text-[#F5F1E8] md:col-span-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold text-[#151515]">
                <Gamepad2 className="h-3.5 w-3.5" />
                DEVELOPER ARCADE
              </span>
              <h3 className="mt-4 font-punch text-2xl uppercase">
                5 PLAYABLE ARCADE GAMES
              </h3>
              <p className="mt-2 font-display text-sm text-[#F5F1E8]/90">
                Commit or Cap, Who Coded It, Debug This Mess, The Merge Conflict,
                and Build in 60 — with XP, streaks, and daily challenges.
              </p>
            </div>
            <Link
              href="/arcade"
              className="mt-6 inline-flex items-center gap-2 font-mono-lore text-xs font-bold uppercase text-[#D5FF36] underline decoration-2 underline-offset-4"
            >
              <Flame className="h-4 w-4" />
              Enter Developer Arcade →
            </Link>
          </motion.div>

          {/* 4. Achievements (4 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="lore-card flex flex-col justify-between rounded-3xl bg-[#151515] p-7 text-[#F5F1E8] md:col-span-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#F5F1E8] bg-[#FF79B9] px-3 py-1 font-mono-lore text-xs font-bold text-[#151515]">
                <Award className="h-3.5 w-3.5" />
                EARNED BADGES
              </span>
              <h3 className="mt-4 font-punch text-2xl uppercase text-[#D5FF36]">
                8 INTERNET BADGES
              </h3>
              <div className="mt-4 space-y-2 font-mono-lore text-xs">
                <div className="flex items-center justify-between rounded-lg border border-[#F5F1E8]/25 bg-[#F5F1E8]/10 px-3 py-2">
                  <span>TOUCH GRASS EVENTUALLY</span>
                  <span className="text-[#D5FF36]">UNLOCKED</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[#F5F1E8]/25 bg-[#F5F1E8]/10 px-3 py-2">
                  <span>SERIAL PROJECT STARTER</span>
                  <span className="text-[#FF79B9]">UNLOCKED</span>
                </div>
              </div>
            </div>
            <Link
              href="/achievements"
              className="mt-6 inline-flex items-center gap-2 font-mono-lore text-xs font-bold uppercase text-[#FF79B9] underline decoration-2 underline-offset-4"
            >
              View Achievement Vault →
            </Link>
          </motion.div>

          {/* 5. Shareable Developer Card (4 cols) */}
          <motion.div
            whileHover={{ y: -4 }}
            className="lore-card flex flex-col justify-between rounded-3xl bg-[#FF79B9] p-7 text-[#151515] md:col-span-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#F5F1E8] px-3 py-1 font-mono-lore text-xs font-bold">
                <IdCard className="h-3.5 w-3.5" />
                EXPORTABLE CARDS
              </span>
              <h3 className="mt-4 font-punch text-2xl uppercase">
                SHARE YOUR YEAR IN 3 FORMATS
              </h3>
              <p className="mt-2 font-display text-sm font-medium">
                Download high-res PNG cards sized for Instagram Stories (1080×1920),
                Square Posts (1080×1080), and LinkedIn.
              </p>
            </div>
            <Link
              href="/profile"
              className="mt-6 inline-flex items-center gap-2 font-mono-lore text-xs font-bold uppercase text-[#151515] underline decoration-2 underline-offset-4"
            >
              Customize Sample Card →
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
