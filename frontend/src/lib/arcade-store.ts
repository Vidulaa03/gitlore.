export type ArcadeGameId =
  | "commit-or-cap"
  | "who-coded-it"
  | "debug-this-mess"
  | "merge-conflict"
  | "build-in-60";

export interface ArcadeRunRecord {
  id: string;
  gameId: ArcadeGameId;
  score: number;
  accuracy: string;
  difficulty: string;
  isDaily: boolean;
  timestamp: string;
}

export interface ArcadeProfileStats {
  xp: number;
  bestStreak: number;
  bestScores: Record<ArcadeGameId, number>;
  gamesPlayed: Record<ArcadeGameId, number>;
  dailyCompletedDates: Partial<Record<ArcadeGameId, string>>;
  unlockedBadges: string[];
  recentRuns: ArcadeRunRecord[];
}

const STORAGE_KEY = "gitlore_arcade_stats_v2";

const EMPTY_STATS: ArcadeProfileStats = {
  xp: 0,
  bestStreak: 0,
  bestScores: {
    "commit-or-cap": 0,
    "who-coded-it": 0,
    "debug-this-mess": 0,
    "merge-conflict": 0,
    "build-in-60": 0,
  },
  gamesPlayed: {
    "commit-or-cap": 0,
    "who-coded-it": 0,
    "debug-this-mess": 0,
    "merge-conflict": 0,
    "build-in-60": 0,
  },
  dailyCompletedDates: {},
  unlockedBadges: [],
  recentRuns: [],
};

export const ARCADE_BADGE_CATALOG = [
  { id: "first-play", name: "Quarter Inserted", rule: "Complete your first Arcade game" },
  { id: "streak-5", name: "Hot Hand 5x", rule: "Hit a 5+ answer streak in any game" },
  { id: "daily-cleared", name: "Daily Grinder", rule: "Clear a Daily Challenge round" },
  { id: "bug-hunter", name: "Bug Blaster", rule: "Score 400+ in Debug This Mess" },
  { id: "git-wizard", name: "Conflict Resolver", rule: "Score 400+ in The Merge Conflict" },
  { id: "speed-runner", name: "60s Menace", rule: "Score 500+ in Build in 60" },
];

export function getTodayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function seededShuffle<T>(items: T[], seedKey: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedKey.length; i++) {
    seed = (seed * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getRankFromXp(xp: number): {
  title: string;
  level: number;
  nextLevelXp: number;
} {
  if (xp < 250) return { title: "Branch Rookie", level: 1, nextLevelXp: 250 };
  if (xp < 750) return { title: "Merge Tactician", level: 2, nextLevelXp: 750 };
  if (xp < 1600) return { title: "Bug Bounty Hunter", level: 3, nextLevelXp: 1600 };
  if (xp < 3000) return { title: "Chaos Captain", level: 4, nextLevelXp: 3000 };
  return { title: "GitWrapped Legend", level: 5, nextLevelXp: 5000 };
}

export function loadArcadeStats(): ArcadeProfileStats {
  if (typeof window === "undefined") return EMPTY_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATS;
    const parsed = JSON.parse(raw) as Partial<ArcadeProfileStats>;
    return {
      ...EMPTY_STATS,
      ...parsed,
      bestScores: { ...EMPTY_STATS.bestScores, ...(parsed.bestScores ?? {}) },
      gamesPlayed: { ...EMPTY_STATS.gamesPlayed, ...(parsed.gamesPlayed ?? {}) },
      dailyCompletedDates: parsed.dailyCompletedDates ?? {},
      unlockedBadges: parsed.unlockedBadges ?? [],
      recentRuns: parsed.recentRuns ?? [],
    };
  } catch {
    return EMPTY_STATS;
  }
}

export function recordArcadeRun(input: {
  gameId: ArcadeGameId;
  score: number;
  maxStreak: number;
  accuracy: string;
  difficulty: string;
  isDaily: boolean;
}): ArcadeProfileStats {
  const prev = loadArcadeStats();
  const earnedXp = Math.max(25, Math.round(input.score * 0.35) + (input.isDaily ? 75 : 0));
  const today = getTodayUtcDate();

  const badges = new Set(prev.unlockedBadges);
  badges.add("first-play");
  if (input.maxStreak >= 5) badges.add("streak-5");
  if (input.isDaily) badges.add("daily-cleared");
  if (input.gameId === "debug-this-mess" && input.score >= 400) badges.add("bug-hunter");
  if (input.gameId === "merge-conflict" && input.score >= 400) badges.add("git-wizard");
  if (input.gameId === "build-in-60" && input.score >= 500) badges.add("speed-runner");

  const next: ArcadeProfileStats = {
    xp: prev.xp + earnedXp,
    bestStreak: Math.max(prev.bestStreak, input.maxStreak),
    bestScores: {
      ...prev.bestScores,
      [input.gameId]: Math.max(prev.bestScores[input.gameId] || 0, input.score),
    },
    gamesPlayed: {
      ...prev.gamesPlayed,
      [input.gameId]: (prev.gamesPlayed[input.gameId] || 0) + 1,
    },
    dailyCompletedDates: input.isDaily
      ? { ...prev.dailyCompletedDates, [input.gameId]: today }
      : prev.dailyCompletedDates,
    unlockedBadges: Array.from(badges),
    recentRuns: [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        gameId: input.gameId,
        score: input.score,
        accuracy: input.accuracy,
        difficulty: input.difficulty,
        isDaily: input.isDaily,
        timestamp: new Date().toISOString(),
      },
      ...prev.recentRuns,
    ].slice(0, 10),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }
  return next;
}
