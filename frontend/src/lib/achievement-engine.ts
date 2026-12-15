import type { AchievementItem } from "@/types/gitlore";

export interface AchievementCheckInput {
  commits: number;
  activeLanguagesOver3Pct: number;
  openSourcePrCount: number;
  longestStreakDays: number | null;
  longestInactiveGapDays?: number | null;
  activeDays: number;
  repositoriesTouched: number;
  pullRequests: number;
  mainRepoCommits?: number;
}

export function evaluateAchievements(
  input: AchievementCheckInput
): AchievementItem[] {
  const streak = input.longestStreakDays ?? 0;
  const gap = input.longestInactiveGapDays ?? 0;
  const mainRepoCommits = input.mainRepoCommits ?? 0;

  return [
    {
      id: "touch-grass",
      code: "STREAK-14",
      name: "Touch Grass Eventually",
      description: "Maintained a consecutive daily contribution streak of 14+ UTC days.",
      criteria: "Longest streak ≥ 14 consecutive UTC days",
      unlocked: streak >= 14,
      progressLabel:
        input.longestStreakDays !== null ? `${streak} / 14 days` : "Unavailable",
      tier: "gold",
      accent: "lime",
    },
    {
      id: "serial-starter",
      code: "REPO-15",
      name: "Serial Project Starter",
      description: "Created or pushed code across 15+ repositories in a single year.",
      criteria: "≥ 15 active repositories",
      unlocked: input.repositoriesTouched >= 15,
      progressLabel: `${input.repositoriesTouched} / 15 repos`,
      tier: "silver",
      accent: "orange",
    },
    {
      id: "language-commitment-issues",
      code: "LANG-4",
      name: "Language Commitment Issues",
      description: "Explored 4 or more distinct programming languages (≥ 3% share each).",
      criteria: "≥ 4 languages with ≥ 3% byte share",
      unlocked: input.activeLanguagesOver3Pct >= 4,
      progressLabel: `${input.activeLanguagesOver3Pct} / 4 languages`,
      tier: "gold",
      accent: "pink",
    },
    {
      id: "pr-magnet",
      code: "PR-30",
      name: "Pull Request Magnet",
      description: "Authored 30 or more pull requests across accessible repositories.",
      criteria: "≥ 30 authored pull requests",
      unlocked: input.pullRequests >= 30,
      progressLabel: `${input.pullRequests} / 30 PRs`,
      tier: "silver",
      accent: "purple",
    },
    {
      id: "comeback-kid",
      code: "GAP-14",
      name: "The Comeback Kid",
      description: "Returned to ship code after an inactive break of 14+ consecutive days.",
      criteria: "Returned after ≥ 14 inactive UTC days between commits",
      unlocked: input.commits > 0 && gap >= 14,
      progressLabel:
        input.longestInactiveGapDays !== null && input.longestInactiveGapDays !== undefined
          ? `${gap} / 14 gap days`
          : "0 / 14 gap days",
      tier: "bronze",
      accent: "orange",
    },
    {
      id: "consistency-is-key",
      code: "DAYS-150",
      name: "Consistency Is Key",
      description: "Showed up across at least 150 active UTC calendar days this year.",
      criteria: "≥ 150 active days recorded",
      unlocked: input.activeDays >= 150,
      progressLabel: `${input.activeDays} / 150 active days`,
      tier: "gold",
      accent: "lime",
    },
    {
      id: "main-character-energy",
      code: "MAIN-500",
      name: "Main Character Energy",
      description: "Hit 500+ total commits or 150+ commits in your flagship repository.",
      criteria: "≥ 500 total commits OR ≥ 150 commits in top repo",
      unlocked: input.commits >= 500 || mainRepoCommits >= 150,
      progressLabel: `${input.commits.toLocaleString()} / 500 commits`,
      tier: "mythic",
      accent: "purple",
    },
    {
      id: "open-source-enjoyer",
      code: "OSS-5",
      name: "Open Source Enjoyer",
      description: "Opened 5 or more pull requests in external public community projects.",
      criteria: "≥ 5 external public PRs",
      unlocked: input.openSourcePrCount >= 5,
      progressLabel: `${input.openSourcePrCount} / 5 external PRs`,
      tier: "mythic",
      accent: "pink",
    },
  ];
}
