"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Dna,
  Flame,
  Gamepad2,
  GitCompare,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { DemoBadge } from "@/components/animations/FloatingElements";
import { BuildIn60Game } from "@/components/games/BuildIn60Game";
import { CommitOrCapGame } from "@/components/games/CommitOrCapGame";
import { DebugThisMessGame } from "@/components/games/DebugThisMessGame";
import { MergeConflictGame } from "@/components/games/MergeConflictGame";
import { WhoCodedItGame } from "@/components/games/WhoCodedItGame";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useRecapData } from "@/hooks/useRecapData";
import {
  ARCADE_BADGE_CATALOG,
  getRankFromXp,
  getTodayUtcDate,
  loadArcadeStats,
  recordArcadeRun,
  type ArcadeGameId,
  type ArcadeProfileStats,
} from "@/lib/arcade-store";
import { decodeGroupChallenge, encodeGroupChallenge } from "@/lib/social-generators";

const GAME_TABS: { id: ArcadeGameId; num: string; name: string; tag: string }[] = [
  { id: "commit-or-cap", num: "01", name: "Commit or Cap?", tag: "10s Truth Blitz" },
  { id: "who-coded-it", num: "02", name: "Who Coded It?", tag: "Profile Detective" },
  { id: "debug-this-mess", num: "03", name: "Debug This Mess", tag: "JS / Py / Java / C++" },
  { id: "merge-conflict", num: "04", name: "The Merge Conflict", tag: "Git Crisis L1–L5" },
  { id: "build-in-60", num: "05", name: "Build in 60", tag: "60s Logic Sprint" },
];

function ArcadeContent() {
  const { recap, source } = useRecapData(2026);
  const searchParams = useSearchParams();
  const challengeParam = searchParams.get("challenge");
  const incomingChallenge = decodeGroupChallenge(challengeParam);

  const [activeGame, setActiveGame] = useState<ArcadeGameId>("commit-or-cap");
  const [stats, setStats] = useState<ArcadeProfileStats>(() => loadArcadeStats());
  const [challengeCopied, setChallengeCopied] = useState(false);

  useEffect(() => {
    setStats(loadArcadeStats());
  }, []);

  const rank = getRankFromXp(stats.xp);
  const today = getTodayUtcDate();
  const dailyClearedCount = GAME_TABS.filter(
    (g) => stats.dailyCompletedDates[g.id] === today
  ).length;

  function handleGameComplete(
    gameId: ArcadeGameId,
    result: {
      score: number;
      maxStreak: number;
      accuracy: string;
      difficulty: string;
      isDaily: boolean;
    }
  ) {
    const updated = recordArcadeRun({ gameId, ...result });
    setStats(updated);
  }

  async function copyFriendChallenge() {
    const bestForTab = stats.bestScores[activeGame] || 0;
    const token = encodeGroupChallenge({
      challenger: recap.user.username,
      archetype: recap.personality.title,
      commits: recap.totals.commits,
      topLanguage: recap.topLanguage.name,
      arcadeScore: bestForTab,
      gameName: GAME_TABS.find((g) => g.id === activeGame)?.name,
    });
    const url = `${window.location.origin}/arcade?challenge=${encodeURIComponent(token)}`;
    await navigator.clipboard?.writeText(url);
    setChallengeCopied(true);
    setTimeout(() => setChallengeCopied(false), 2000);
  }

  return (
    <main className="flex-1 bg-[#151515] bg-grid-dark py-10 text-[#F5F1E8] sm:py-12">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-8 lg:px-10 space-y-10">
        {/* Incoming Group Chat Challenge Banner */}
        {incomingChallenge ? (
          <section className="lore-card-lg rounded-3xl bg-[#FF79B9] p-6 text-[#151515]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="rounded-md bg-[#151515] px-2.5 py-1 font-mono-lore text-xs font-bold uppercase text-[#D5FF36]">
                  FRIEND CHALLENGE RECEIVED
                </span>
                <h2 className="mt-2 font-punch text-2xl uppercase">
                  @{incomingChallenge.challenger} CHALLENGED YOUR STATS!
                </h2>
                <p className="mt-1 font-display text-sm font-semibold">
                  Archetype: {incomingChallenge.archetype} · {incomingChallenge.commits.toLocaleString()} commits · Top Lang: {incomingChallenge.topLanguage}
                  {incomingChallenge.arcadeScore !== undefined
                    ? ` · ${incomingChallenge.gameName ?? "Arcade"} Score to Beat: ${incomingChallenge.arcadeScore} pts`
                    : ""}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] px-4 py-3 font-mono-lore text-xs font-bold">
                You: {recap.personality.title} ({recap.totals.commits.toLocaleString()} commits)
              </div>
            </div>
          </section>
        ) : null}

        {/* Arcade Header + XP Progression Bar */}
        <header className="flex flex-col justify-between gap-6 border-b-[3px] border-[#F5F1E8]/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3.5 py-1 font-mono-lore text-xs font-bold uppercase text-[#151515]">
                <Gamepad2 className="h-4 w-4" />
                THE DEVELOPER ARCADE
              </span>
              {source === "demo" ? (
                <>
                  <DemoBadge label="USING DEMO DATA" />
                  <Link
                    href="/connect#add-github"
                    className="rounded-full border-2 border-[#151515] bg-[#FF5738] px-3 py-1 font-mono-lore text-[11px] font-bold uppercase text-[#F5F1E8]"
                  >
                    + Add My Own GitHub
                  </Link>
                </>
              ) : (
                <span className="rounded-full border-2 border-[#151515] bg-[#7957FF] px-3 py-1 font-mono-lore text-[11px] font-bold uppercase text-[#F5F1E8]">
                  @{recap.user.username}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-punch text-4xl leading-[0.95] uppercase sm:text-6xl">
              5 GAMES. <span className="text-[#FF79B9]">ZERO BORING SLIDERS.</span>
            </h1>
            <p className="mt-3 max-w-2xl font-display text-base text-[#F5F1E8]/80">
              Earn XP, build win streaks, unlock Arcade badges, clear Daily Challenges, and challenge your group chat.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={copyFriendChallenge}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#D5FF36] px-4 py-3 font-punch text-xs uppercase text-[#151515]"
            >
              {challengeCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {challengeCopied ? "Challenge Copied!" : "Challenge Group Chat"}
            </button>
            <Link
              href="/arcade/roast"
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-4 py-3 font-punch text-xs uppercase text-[#F5F1E8]"
            >
              <Flame className="h-4 w-4" />
              5-Category Roast
            </Link>
            <Link
              href="/arcade/twin"
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#7957FF] px-4 py-3 font-punch text-xs uppercase text-[#F5F1E8]"
            >
              <Users className="h-4 w-4" />
              Coding Twin
            </Link>
          </div>
        </header>

        {/* Competitive HUD */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border-2 border-[#D5FF36] bg-[#151515] p-4">
            <div className="font-mono-lore text-[11px] uppercase text-[#D5FF36]">
              ARCADE RANK · LVL {rank.level}
            </div>
            <div className="mt-1 font-punch text-2xl">{rank.title}</div>
            <div className="mt-2 font-mono-lore text-xs text-[#F5F1E8]/75">
              {stats.xp.toLocaleString()} / {rank.nextLevelXp.toLocaleString()} XP
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#FF5738] bg-[#151515] p-4">
            <div className="font-mono-lore text-[11px] uppercase text-[#FF5738]">
              PERSONAL BEST STREAK
            </div>
            <div className="mt-1 font-punch text-3xl">{stats.bestStreak}x</div>
            <div className="mt-1 font-mono-lore text-xs text-[#F5F1E8]/75">
              Highest consecutive streak
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#FF79B9] bg-[#151515] p-4">
            <div className="font-mono-lore text-[11px] uppercase text-[#FF79B9]">
              DAILY CHALLENGES ({today})
            </div>
            <div className="mt-1 font-punch text-3xl">{dailyClearedCount} / 5</div>
            <div className="mt-1 font-mono-lore text-xs text-[#F5F1E8]/75">
              +75 bonus XP per daily clear
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#7957FF] bg-[#151515] p-4">
            <div className="font-mono-lore text-[11px] uppercase text-[#7957FF]">
              ARCADE BADGES
            </div>
            <div className="mt-1 font-punch text-3xl">
              {stats.unlockedBadges.length} / {ARCADE_BADGE_CATALOG.length}
            </div>
            <div className="mt-1 font-mono-lore text-xs text-[#F5F1E8]/75">
              Earned through gameplay
            </div>
          </div>
        </section>

        {/* Game Switcher Tabs */}
        <nav className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5" aria-label="Arcade Games">
          {GAME_TABS.map((tab) => {
            const active = activeGame === tab.id;
            const best = stats.bestScores[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGame(tab.id)}
                className={`rounded-2xl border-[3px] border-[#151515] p-4 text-left transition-transform ${
                  active
                    ? "bg-[#D5FF36] text-[#151515] -translate-y-1 shadow-[4px_4px_0px_#FF5738]"
                    : "bg-[#F5F1E8]/10 text-[#F5F1E8] hover:bg-[#F5F1E8]/20"
                }`}
              >
                <div className="flex items-center justify-between font-mono-lore text-[10px] font-bold uppercase">
                  <span>GAME {tab.num}</span>
                  <span>PB: {best}</span>
                </div>
                <div className="mt-1 font-punch text-lg leading-tight uppercase">
                  {tab.name}
                </div>
                <div className="mt-1 font-mono-lore text-[11px] opacity-80">
                  {tab.tag}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Active Game Stage + Local Scoreboard */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            {activeGame === "commit-or-cap" ? (
              <CommitOrCapGame
                recap={recap}
                onComplete={(res) => handleGameComplete("commit-or-cap", res)}
              />
            ) : null}
            {activeGame === "who-coded-it" ? (
              <WhoCodedItGame
                recap={recap}
                onComplete={(res) => handleGameComplete("who-coded-it", res)}
              />
            ) : null}
            {activeGame === "debug-this-mess" ? (
              <DebugThisMessGame
                onComplete={(res) => handleGameComplete("debug-this-mess", res)}
              />
            ) : null}
            {activeGame === "merge-conflict" ? (
              <MergeConflictGame
                onComplete={(res) => handleGameComplete("merge-conflict", res)}
              />
            ) : null}
            {activeGame === "build-in-60" ? (
              <BuildIn60Game
                onComplete={(res) => handleGameComplete("build-in-60", res)}
              />
            ) : null}
          </div>

          {/* Competitive Side Panel: Personal Bests & Unlockable Badges */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border-2 border-[#F5F1E8]/25 bg-black/50 p-6 space-y-4">
              <div className="flex items-center gap-2 font-punch text-lg uppercase text-[#D5FF36]">
                <Trophy className="h-5 w-5" />
                Personal Scoreboard
              </div>
              <div className="space-y-2">
                {GAME_TABS.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl border border-[#F5F1E8]/15 bg-[#F5F1E8]/5 px-3.5 py-2.5 font-mono-lore text-xs"
                  >
                    <span>{g.name}</span>
                    <span className="font-bold text-[#D5FF36]">
                      {(stats.bestScores[g.id] || 0).toLocaleString()} pts
                    </span>
                  </div>
                ))}
              </div>
              {stats.recentRuns.length > 0 ? (
                <div className="pt-2 border-t border-[#F5F1E8]/15 space-y-1.5">
                  <div className="font-mono-lore text-[10px] uppercase text-[#FF79B9]">
                    Recent Runs
                  </div>
                  {stats.recentRuns.slice(0, 4).map((r) => (
                    <div
                      key={r.id}
                      className="flex justify-between font-mono-lore text-[11px] text-[#F5F1E8]/80"
                    >
                      <span>{r.gameId}</span>
                      <span>
                        {r.score} pts ({r.accuracy})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="font-mono-lore text-[11px] text-[#F5F1E8]/60">
                  Play any game to log your personal bests and earn XP.
                </p>
              )}
            </div>

            <div className="rounded-3xl border-2 border-[#F5F1E8]/25 bg-black/50 p-6 space-y-3">
              <div className="flex items-center gap-2 font-punch text-lg uppercase text-[#FF79B9]">
                <Award className="h-5 w-5" />
                Arcade Badges
              </div>
              <div className="space-y-2">
                {ARCADE_BADGE_CATALOG.map((b) => {
                  const unlocked = stats.unlockedBadges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border px-3 py-2 font-mono-lore text-xs ${
                        unlocked
                          ? "border-[#D5FF36] bg-[#D5FF36]/15 text-[#D5FF36]"
                          : "border-[#F5F1E8]/15 bg-[#F5F1E8]/5 text-[#F5F1E8]/55"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{b.name}</span>
                        <span>{unlocked ? "UNLOCKED" : "LOCKED"}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] opacity-85">{b.rule}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {/* GitHub DNA & Year vs Year */}
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="lore-card-lg rounded-3xl bg-[#D5FF36] p-6 text-[#151515] sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase">
              <Dna className="h-4 w-4" />
              PERMANENT IDENTITY · GITHUB DNA
            </div>
            <h2 className="mt-3 font-punch text-3xl uppercase">
              {recap.personality.hybridTitle ?? recap.personality.title}
            </h2>
            <p className="mt-2 font-display text-sm font-medium">
              {recap.personality.description}
            </p>

            <div className="mt-5 space-y-2">
              {recap.personality.evidence.map((ev) => (
                <div
                  key={ev.signal}
                  className="flex items-center justify-between rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-3.5 py-2.5 font-mono-lore text-xs font-bold"
                >
                  <span>{ev.signal}</span>
                  <span className="text-[#7957FF]">{ev.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-6 text-[#151515] sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono-lore text-xs font-bold uppercase text-[#FF5738]">
                <GitCompare className="h-4 w-4" />
                YEAR VS YEAR PROGRESSION
              </div>
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 font-mono-lore text-xs font-bold text-[#7957FF] underline"
              >
                <Sparkles className="h-3.5 w-3.5" /> Open Social Share Studio
              </Link>
            </div>
            <h2 className="mt-3 font-punch text-3xl uppercase">
              YOUR MULTI-YEAR ARC
            </h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {recap.yearComparisons.map((yc) => (
                <div
                  key={yc.year}
                  className={`rounded-2xl border-2 border-[#151515] p-4 ${
                    yc.year === recap.year ? "bg-[#FF79B9]" : "bg-white"
                  }`}
                >
                  <div className="font-punch text-2xl">{yc.year}</div>
                  <div className="mt-1 font-mono-lore text-[11px] font-bold uppercase text-[#7957FF]">
                    {yc.archetype}
                  </div>
                  <dl className="mt-3 space-y-1 font-mono-lore text-xs">
                    <div className="flex justify-between">
                      <dt>Commits</dt>
                      <dd className="font-bold">{yc.totalCommits.toLocaleString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Contribs</dt>
                      <dd className="font-bold">{yc.totalContributions.toLocaleString()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Repos</dt>
                      <dd className="font-bold">{yc.repositoriesTouched}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Top Lang</dt>
                      <dd className="font-bold">{yc.topLanguage}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ArcadePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 bg-[#151515] p-12 text-center font-punch text-2xl text-[#D5FF36]">
            Loading Developer Arcade...
          </div>
        }
      >
        <ArcadeContent />
      </Suspense>
      <Footer />
    </div>
  );
}
