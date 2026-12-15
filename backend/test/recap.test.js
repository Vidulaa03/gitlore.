import test from "node:test";
import assert from "node:assert/strict";
import { generateAnnualRecap } from "../src/recap.js";

test("generates the frontend recap shape and hides private repository names", () => {
  const recap = generateAnnualRecap({
    year: 2026,
    account: {
      username: "octocat",
      display_name: "The Octocat",
      avatar_url: "https://example.com/avatar.png",
      include_private_repos: false,
    },
    user: {
      createdAt: "2011-01-25T18:44:36Z",
      contributionsCollection: {
        totalCommitContributions: 8,
        totalPullRequestContributions: 2,
        totalIssueContributions: 1,
        contributionCalendar: {
          totalContributions: 11,
          weeks: [
            {
              contributionDays: [
                { date: "2026-10-01", contributionCount: 2 },
                { date: "2026-10-02", contributionCount: 5 },
                { date: "2026-10-03", contributionCount: 4 },
              ],
            },
          ],
        },
        commitContributionsByRepository: [
          {
            repository: {
              name: "secret-project",
              nameWithOwner: "octocat/secret-project",
              isPrivate: true,
              stargazerCount: 0,
            },
            contributions: { totalCount: 8 },
          },
        ],
      },
      repositories: {
        nodes: [
          {
            isPrivate: true,
            languages: {
              edges: [{ size: 100, node: { name: "Rust", color: "#dea584" } }],
            },
          },
          {
            isPrivate: false,
            languages: {
              edges: [{ size: 20, node: { name: "TypeScript", color: "#3178c6" } }],
            },
          },
        ],
      },
    },
  });

  assert.equal(recap.user.username, "octocat");
  assert.equal(recap.totals.commits, 8);
  assert.equal(recap.mainCharacterRepo.name, "private-project");
  assert.equal(recap.mainCharacterRepo.fullName, "private/hidden-name");
  assert.deepEqual(recap.languages.map((language) => language.name), ["TypeScript"]);
  assert.equal(recap.heatmap.length, 3);
  assert.equal(recap.yearComparisons[0].year, 2026);
});
