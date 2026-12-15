import { evaluateAchievements } from "@/lib/achievement-engine";
import {
  buildCodingConfessions,
  buildMultiCategoryRoasts,
  buildStarterPack,
  computeLongestInactiveGapDays,
} from "@/lib/social-generators";
import type { AnnualRecapData, HeatmapCell } from "@/types/gitlore";

function generateDemoHeatmap(): HeatmapCell[] {
  const cells: HeatmapCell[] = [];
  const start = new Date("2026-01-01T00:00:00Z");
  for (let i = 0; i < 364; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const month = d.getUTCMonth();
    const day = d.getUTCDay();
    const wave = Math.abs(Math.sin(i * 0.37) + Math.cos(i * 0.19));
    const octBoost = month === 9 ? 1.7 : month === 2 ? 1.35 : 1;
    const weekdayBoost = day >= 2 && day <= 4 ? 1.25 : 0.85;
    const raw = Math.floor(wave * 3.1 * octBoost * weekdayBoost);
    // Include an intentional 16-day July break so "The Comeback Kid" criteria is genuinely met
    const inBreak = i >= 185 && i <= 200;
    const count = inBreak || i % 11 === 0 ? 0 : Math.min(raw, 18);
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 3 ? 1 : count <= 7 ? 2 : count <= 12 ? 3 : 4;
    cells.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }
  return cells;
}

const demoHeatmap = generateDemoHeatmap();
const demoInactiveGap = computeLongestInactiveGapDays(demoHeatmap);

const BASE_DEMO: AnnualRecapData = {
  year: 2026,
  isDemo: true,
  generatedAt: "2026-12-14T17:00:00Z",
  user: {
    username: "nova-commits",
    displayName: "Nova (Illustrative Demo)",
    memberSinceYear: 2021,
    includePrivateRepos: false,
  },
  totals: {
    commits: 1248,
    contributions: 1492,
    repositoriesTouched: 27,
    pullRequests: 94,
    issuesOpened: 38,
    longestStreakDays: 29,
    longestInactiveGapDays: demoInactiveGap,
    activeDays: 229,
  },
  metricDefinitions: {
    commits:
      "Authored commits recorded across default branches and tracked repository events in 2026 (deduplicated by commit SHA).",
    contributions:
      "GitHub contribution calendar total: commits, opened pull requests, issues, and PR reviews.",
    pullRequests: "Pull requests authored by you across accessible repositories in 2026.",
    issues: "Issues opened by you across accessible repositories in 2026.",
    streak:
      "Consecutive UTC calendar days with at least one recorded GitHub contribution.",
  },
  topLanguage: {
    name: "TypeScript",
    percentage: 46.4,
    bytes: 1842900,
    repoCount: 14,
    color: "#7957FF",
    quips:
      "You wrote enough type gymnastics to make the TypeScript compiler ask for a weekend off.",
  },
  languages: [
    {
      name: "TypeScript",
      percentage: 46.4,
      bytes: 1842900,
      repoCount: 14,
      color: "#7957FF",
      quips: "Strict mode survivor.",
    },
    {
      name: "Rust",
      percentage: 22.8,
      bytes: 905600,
      repoCount: 5,
      color: "#FF5738",
      quips: "Fighting the borrow checker for fun.",
    },
    {
      name: "Java",
      percentage: 14.9,
      bytes: 591800,
      repoCount: 4,
      color: "#D5FF36",
      quips: "Enterprise-grade caffeine fuel.",
    },
    {
      name: "Python",
      percentage: 10.2,
      bytes: 405100,
      repoCount: 6,
      color: "#FF79B9",
      quips: "Quick scripts that became permanent infrastructure.",
    },
    {
      name: "CSS",
      percentage: 5.7,
      bytes: 226400,
      repoCount: 11,
      color: "#151515",
      quips: "Centering divs with chaotic confidence.",
    },
  ],
  monthlyActivity: [
    { month: "Jan", commits: 72, pullRequests: 5, issues: 2, contributions: 86 },
    { month: "Feb", commits: 88, pullRequests: 7, issues: 4, contributions: 104 },
    { month: "Mar", commits: 134, pullRequests: 11, issues: 5, contributions: 158 },
    { month: "Apr", commits: 95, pullRequests: 8, issues: 3, contributions: 112 },
    { month: "May", commits: 79, pullRequests: 6, issues: 2, contributions: 94 },
    { month: "Jun", commits: 102, pullRequests: 9, issues: 3, contributions: 120 },
    { month: "Jul", commits: 41, pullRequests: 3, issues: 1, contributions: 49 },
    { month: "Aug", commits: 91, pullRequests: 7, issues: 4, contributions: 109 },
    { month: "Sep", commits: 118, pullRequests: 9, issues: 3, contributions: 141 },
    { month: "Oct", commits: 189, pullRequests: 14, issues: 6, contributions: 228 },
    { month: "Nov", commits: 124, pullRequests: 8, issues: 3, contributions: 149 },
    { month: "Dec", commits: 92, pullRequests: 6, issues: 2, contributions: 116 },
  ],
  weekdayActivity: [
    { day: "Mon", contributions: 198 },
    { day: "Tue", contributions: 245 },
    { day: "Wed", contributions: 279 },
    { day: "Thu", contributions: 262 },
    { day: "Fri", contributions: 214 },
    { day: "Sat", contributions: 168 },
    { day: "Sun", contributions: 126 },
  ],
  heatmap: demoHeatmap,
  peakMonth: "October",
  peakWeekday: "Wednesday",
  mainCharacterRepo: {
    name: "synth-canvas",
    fullName: "nova-commits/synth-canvas",
    description:
      "Audio-reactive procedural shader playground with live MIDI mapping and zero chill.",
    primaryLanguage: "TypeScript",
    commits: 412,
    pullRequests: 29,
    stars: 342,
    isPrivate: false,
    url: "https://github.com/nova-commits/synth-canvas",
  },
  collaborators: [
    {
      username: "kaito-dev",
      interactions: 31,
      sharedRepos: 4,
      roleLabel: "Frequent PR Reviewer",
    },
    {
      username: "mira-builds",
      interactions: 19,
      sharedRepos: 2,
      roleLabel: "Co-Maintainer",
    },
    {
      username: "tomas-rs",
      interactions: 14,
      sharedRepos: 2,
      roleLabel: "Issue & Bug Triage Ally",
    },
  ],
  openSourcePrCount: 24,
  personality: {
    primary: "THE_SIDE_QUEST_ADDICT",
    secondary: "THE_LANGUAGE_HOPPER",
    title: "THE SIDE QUEST ADDICT",
    hybridTitle: "THE SIDE QUEST ADDICT × LANGUAGE HOPPER",
    tagline:
      "You came to build one project. You left with seven unfinished ideas.",
    description:
      "Your 2026 activity spans 27 repositories, a bold October experimentation wave, and hopping from TypeScript UIs straight into Rust memory puzzles.",
    disclaimer:
      "Playful GitWrapped archetype derived strictly from your observable repository, language, and contribution patterns — never a measure of developer skill or hours worked.",
    dominantColor: "orange",
    evidence: [
      {
        signal: "Side Quest Count",
        value: "27 distinct repos touched",
        weight: 0.36,
      },
      {
        signal: "Language Hopping",
        value: "5 active languages (TS 46%, Rust 23%)",
        weight: 0.34,
      },
      {
        signal: "Peak Surge",
        value: "228 contributions in October alone",
        weight: 0.3,
      },
    ],
  },
  plotTwist: {
    headline: "THE OCTOBER RUST DETOUR",
    detail:
      "After 8 months of TypeScript dominance, 68% of your Rust activity erupted inside 19 days in October — turning a side experiment into your second-most-used language of 2026.",
    metricLabel: "Unexpected Surge",
    metricValue: "+410% Rust bytes",
  },
  achievements: evaluateAchievements({
    commits: 1248,
    activeLanguagesOver3Pct: 5,
    openSourcePrCount: 24,
    longestStreakDays: 29,
    longestInactiveGapDays: demoInactiveGap,
    activeDays: 229,
    repositoriesTouched: 27,
    pullRequests: 94,
    mainRepoCommits: 412,
  }),
  roasts: [],
  yearComparisons: [
    {
      year: 2024,
      totalCommits: 640,
      totalContributions: 742,
      topLanguage: "JavaScript",
      repositoriesTouched: 14,
      archetype: "THE ONE-PERSON ARMY",
    },
    {
      year: 2025,
      totalCommits: 985,
      totalContributions: 1140,
      topLanguage: "TypeScript",
      repositoriesTouched: 21,
      archetype: "THE MASTER BUILDER",
    },
    {
      year: 2026,
      totalCommits: 1248,
      totalContributions: 1492,
      topLanguage: "TypeScript",
      repositoriesTouched: 27,
      archetype: "THE SIDE QUEST ADDICT",
    },
  ],
};

export const DEMO_RECAP_DATA: AnnualRecapData = {
  ...BASE_DEMO,
  roasts: buildMultiCategoryRoasts(BASE_DEMO),
  starterPack: buildStarterPack(BASE_DEMO),
  confessions: buildCodingConfessions(BASE_DEMO),
};
