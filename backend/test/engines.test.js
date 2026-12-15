import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLongestInactiveGapDays,
  computeLongestUtcStreak,
  evaluateAchievements,
  findPeakMonth,
  findPeakWeekday,
} from "../src/engines.js";

test("calculates UTC streaks, inactive gaps, peak month and weekday", () => {
  const cells = [
    { date: "2026-10-01", count: 2 },
    { date: "2026-10-02", count: 5 },
    { date: "2026-10-03", count: 1 },
    { date: "2026-10-04", count: 0 },
    { date: "2026-10-05", count: 4 },
  ];

  assert.equal(computeLongestUtcStreak(cells), 3);
  assert.equal(computeLongestInactiveGapDays(cells), 1);
  assert.equal(findPeakMonth(cells), "October");
  assert.equal(findPeakWeekday(cells), "Friday");
});

test("does not award achievements below their thresholds", () => {
  const results = evaluateAchievements({
    commits: 499,
    activeLanguagesOver3Pct: 3,
    openSourcePrCount: 4,
    longestStreakDays: 13,
    longestInactiveGapDays: 13,
    activeDays: 149,
    repositoriesTouched: 14,
    pullRequests: 29,
    mainRepoCommits: 149,
  });
  assert.equal(results.every((achievement) => !achievement.unlocked), true);
});

test("handles empty calendar inputs", () => {
  assert.equal(computeLongestUtcStreak([]), null);
  assert.equal(computeLongestInactiveGapDays([]), 0);
  assert.equal(findPeakMonth([]), "Unavailable");
});
