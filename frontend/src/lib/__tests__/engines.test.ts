import { describe, expect, it } from "vitest";
import { evaluateAchievements } from "@/lib/achievement-engine";
import { isValidGitHubUsername, normalizeGitHubUsername } from "@/lib/github-username";
import { classifyDeveloperPersonality } from "@/lib/personality-engine";
import {
  buildCodingConfessions,
  buildMultiCategoryRoasts,
  buildStarterPack,
  computeLongestInactiveGapDays,
} from "@/lib/social-generators";
import { DEMO_RECAP_DATA } from "@/lib/demo-data";

describe("Personality Engine", () => {
  it("classifies high repo breadth and multi-language activity as Side Quest Addict / Language Hopper", () => {
    const result = classifyDeveloperPersonality({
      totalCommits: 1100,
      repositoriesTouched: 25,
      pullRequests: 40,
      openSourcePrCount: 12,
      collaboratorsCount: 3,
      activeLanguageCount: 5,
      topLanguageShare: 42,
      topLanguageName: "TypeScript",
      peakMonthContributions: 210,
      averageMonthContributions: 95,
      longestStreakDays: 18,
      issuesOpened: 10,
    });

    expect(["THE_SIDE_QUEST_ADDICT", "THE_LANGUAGE_HOPPER"]).toContain(result.primary);
    expect(result.evidence.length).toBeGreaterThanOrEqual(3);
    expect(result.disclaimer).toContain("never a scientific metric");
  });

  it("classifies solo focused builder as One-Person Army / Master Builder", () => {
    const result = classifyDeveloperPersonality({
      totalCommits: 320,
      repositoriesTouched: 4,
      pullRequests: 3,
      openSourcePrCount: 0,
      collaboratorsCount: 0,
      activeLanguageCount: 2,
      topLanguageShare: 80,
      topLanguageName: "Python",
      peakMonthContributions: 45,
      averageMonthContributions: 35,
      longestStreakDays: 10,
      issuesOpened: 2,
    });

    expect(["THE_ONE_PERSON_ARMY", "THE_MASTER_BUILDER"]).toContain(result.primary);
  });
});

describe("Achievement Engine (8 Internet Badges)", () => {
  it("unlocks badges strictly when measurable thresholds are met", () => {
    const items = evaluateAchievements({
      commits: 500,
      activeLanguagesOver3Pct: 4,
      openSourcePrCount: 4,
      longestStreakDays: 14,
      longestInactiveGapDays: 13,
      activeDays: 150,
      repositoriesTouched: 14,
      pullRequests: 30,
      mainRepoCommits: 120,
    });

    const byId = Object.fromEntries(items.map((a) => [a.id, a]));
    expect(byId["touch-grass"].unlocked).toBe(true);
    expect(byId["serial-starter"].unlocked).toBe(false);
    expect(byId["language-commitment-issues"].unlocked).toBe(true);
    expect(byId["pr-magnet"].unlocked).toBe(true);
    expect(byId["comeback-kid"].unlocked).toBe(false);
    expect(byId["consistency-is-key"].unlocked).toBe(true);
    expect(byId["main-character-energy"].unlocked).toBe(true);
    expect(byId["open-source-enjoyer"].unlocked).toBe(false);
  });

  it("handles empty GitHub account without awarding unearned badges", () => {
    const items = evaluateAchievements({
      commits: 0,
      activeLanguagesOver3Pct: 0,
      openSourcePrCount: 0,
      longestStreakDays: null,
      longestInactiveGapDays: 0,
      activeDays: 0,
      repositoriesTouched: 0,
      pullRequests: 0,
      mainRepoCommits: 0,
    });

    expect(items.every((a) => !a.unlocked)).toBe(true);
  });
});

describe("Social Content Generators & Username Normalization", () => {
  it("generates Starter Pack, 5-category Roasts, and Coding Confessions", () => {
    const starterPack = buildStarterPack(DEMO_RECAP_DATA);
    expect(starterPack).toHaveLength(4);

    const roasts = buildMultiCategoryRoasts(DEMO_RECAP_DATA);
    expect(roasts).toHaveLength(3);
    expect(roasts[1].categories).toHaveLength(5);

    const confessions = buildCodingConfessions(DEMO_RECAP_DATA);
    expect(confessions.length).toBeGreaterThanOrEqual(4);

    const gap = computeLongestInactiveGapDays(DEMO_RECAP_DATA.heatmap);
    expect(gap).toBeGreaterThanOrEqual(14);
  });

  it("extracts username from full GitHub URLs, handles, and whitespace", () => {
    expect(normalizeGitHubUsername("https://github.com/dulaa03/")).toBe("dulaa03");
    expect(normalizeGitHubUsername("github.com/octocat?tab=repositories")).toBe("octocat");
    expect(normalizeGitHubUsername("  @torvalds  ")).toBe("torvalds");
    expect(isValidGitHubUsername("dulaa03")).toBe(true);
  });
});
