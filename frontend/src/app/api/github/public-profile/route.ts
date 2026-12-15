import { NextRequest, NextResponse } from "next/server";
import { evaluateAchievements } from "@/lib/achievement-engine";
import { createYearHeatmap } from "@/lib/contribution-calendar";
import { isValidGitHubUsername, normalizeGitHubUsername } from "@/lib/github-username";
import { classifyDeveloperPersonality } from "@/lib/personality-engine";
import {
  buildCodingConfessions,
  buildMultiCategoryRoasts,
  buildStarterPack,
  computeLongestInactiveGapDays,
} from "@/lib/social-generators";
import type {
  AnnualRecapData,
  HighlightRepo,
  LanguageStat,
  MonthlyActivity,
  WeekdayActivity,
} from "@/types/gitlore";

const GH_PUBLIC_API_TOKEN = process.env.GITHUB_PUBLIC_API_TOKEN?.trim();

const GH_HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "User-Agent": "GitWrapped-App/1.0",
  "X-GitHub-Api-Version": "2022-11-28",
  ...(GH_PUBLIC_API_TOKEN
    ? { Authorization: `Bearer ${GH_PUBLIC_API_TOKEN}` }
    : {}),
};

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#7957FF",
  JavaScript: "#D5FF36",
  Python: "#FF79B9",
  Rust: "#FF5738",
  Java: "#FF5738",
  Go: "#7957FF",
  "C++": "#151515",
  C: "#151515",
  HTML: "#FF5738",
  CSS: "#FF79B9",
  Shell: "#D5FF36",
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_FULL = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

interface GhRepo {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  size: number;
  stargazers_count: number;
  fork: boolean;
  private: boolean;
  pushed_at: string;
  html_url: string;
}

interface GhCommitItem {
  sha: string;
  commit?: {
    author?: {
      date?: string;
    };
  };
  repository?: {
    name?: string;
    full_name?: string;
    description?: string | null;
    language?: string | null;
    stargazers_count?: number;
    html_url?: string;
  };
}

interface GhIssueItem {
  repository_url?: string;
  created_at?: string;
}

interface GhSearchResult {
  total_count?: number;
  items?: unknown[];
}

interface SearchPageTask {
  url: string;
  items: unknown[];
  totalCount: number;
  pageCount: number;
  requestedPages: number;
  complete: boolean;
}

const PROFILE_CACHE = new Map<string, { data: AnnualRecapData; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;
const GH_REQUEST_TIMEOUT_MS = 6_000;
const MAX_SEARCH_REQUESTS_PER_LOOKUP = 10;
const INITIAL_SEARCH_REQUESTS_PER_LOOKUP = 3;

async function ghFetch(url: string): Promise<Response> {
  return fetch(url, {
    headers: GH_HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(GH_REQUEST_TIMEOUT_MS),
  });
}

async function ghFetchSafe(url: string): Promise<Response | null> {
  try {
    return await ghFetch(url);
  } catch {
    return null;
  }
}

function createSearchPageTask(
  url: string,
  response: Response | null,
  result: GhSearchResult
): SearchPageTask {
  const totalCount = Number(result.total_count ?? 0);
  const items = Array.isArray(result.items) ? result.items : [];
  return {
    url,
    items,
    totalCount,
    pageCount: Math.min(10, Math.ceil(Math.min(totalCount, 1000) / 100)),
    requestedPages: 0,
    complete:
      Boolean(response?.ok) &&
      Array.isArray(result.items) &&
      totalCount <= 1000,
  };
}

async function fetchAdditionalSearchPages(tasks: SearchPageTask[]): Promise<void> {
  const requests: { task: SearchPageTask; page: number }[] = [];
  let remainingRequests =
    MAX_SEARCH_REQUESTS_PER_LOOKUP - INITIAL_SEARCH_REQUESTS_PER_LOOKUP;

  for (let page = 2; page <= 10 && remainingRequests > 0; page += 1) {
    for (const task of tasks) {
      if (page > task.pageCount || remainingRequests === 0) continue;
      requests.push({ task, page });
      task.requestedPages += 1;
      remainingRequests -= 1;
    }
  }

  const results = await Promise.all(
    requests.map(async ({ task, page }) => {
      const response = await ghFetchSafe(`${task.url}&page=${page}`);
      if (!response?.ok) return { task, items: null };
      try {
        const result: GhSearchResult = await response.json();
        return {
          task,
          items: Array.isArray(result.items) ? result.items : null,
        };
      } catch {
        return { task, items: null };
      }
    })
  );

  for (const { task, items } of results) {
    if (!items) {
      task.complete = false;
      continue;
    }
    task.items.push(...items);
  }

  for (const task of tasks) {
    if (
      task.requestedPages < task.pageCount - 1 ||
      task.items.length < Math.min(task.totalCount, 1000)
    ) {
      task.complete = false;
    }
  }
}

export async function GET(req: NextRequest) {
  const rawUser = normalizeGitHubUsername(req.nextUrl.searchParams.get("username") || "");
  const yearParam = Number(req.nextUrl.searchParams.get("year") || "2026");
  const year = yearParam >= 2008 && yearParam <= 2030 ? yearParam : 2026;

  if (!rawUser || !isValidGitHubUsername(rawUser)) {
    return NextResponse.json(
      {
        code: "invalid_username",
        message: "Please enter a valid GitHub username (letters, numbers, and hyphens).",
      },
      { status: 400 }
    );
  }

  const cacheKey = `${rawUser.toLowerCase()}:${year}`;
  const cached = PROFILE_CACHE.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data);
  }

  try {
    const encodedUser = encodeURIComponent(rawUser);
    const [userRes, firstReposRes] = await Promise.all([
      ghFetch(`https://api.github.com/users/${encodedUser}`),
      ghFetchSafe(
        `https://api.github.com/users/${encodedUser}/repos?type=owner&sort=pushed&per_page=100&page=1`
      ),
    ]);
    if (userRes.status === 404) {
      return NextResponse.json(
        {
          code: "user_not_found",
          message: `GitHub user "@${rawUser}" was not found.`,
        },
        { status: 404 }
      );
    }
    if (userRes.status === 403 || userRes.status === 429) {
      return NextResponse.json(
        {
          code: "rate_limited",
          message:
            "GitHub public API rate limit reached for this IP. Try again in a few minutes or connect via OAuth.",
        },
        { status: 429 }
      );
    }
    if (!userRes.ok) {
      return NextResponse.json(
        {
          code: "github_error",
          message: `GitHub API returned status ${userRes.status}.`,
        },
        { status: 502 }
      );
    }

    const userJson = await userRes.json();
    const login: string = userJson.login;
    const displayName: string = userJson.name || login;
    const avatarUrl: string | undefined = userJson.avatar_url;
    const memberSinceYear = Number(String(userJson.created_at || "2024").slice(0, 4)) || 2024;

    const firstPageData: unknown = firstReposRes?.ok
      ? await firstReposRes.json()
      : [];
    const firstPageRepos: GhRepo[] = Array.isArray(firstPageData)
      ? firstPageData
      : [];
    const secondPageRequest =
      firstPageRepos.length === 100
        ? ghFetch(
            `https://api.github.com/users/${encodeURIComponent(login)}/repos?type=owner&sort=pushed&per_page=100&page=2`
          )
            .then(async (response) => {
              if (!response.ok) return [];
              const pageData: unknown = await response.json();
              return Array.isArray(pageData) ? pageData : [];
            })
            .catch(() => [])
        : Promise.resolve([]);

    const prSearchUrl = `https://api.github.com/search/issues?q=author:${encodeURIComponent(login)}+type:pr+created:${year}-01-01..${year}-12-31&per_page=100`;
    const issueSearchUrl = `https://api.github.com/search/issues?q=author:${encodeURIComponent(login)}+type:issue+created:${year}-01-01..${year}-12-31&per_page=100`;
    const commitSearchUrl = `https://api.github.com/search/commits?q=author:${encodeURIComponent(login)}+author-date:${year}-01-01..${year}-12-31&sort=author-date&order=desc&per_page=100`;

    // Search activity and fetch any remaining repositories concurrently.
    const [prRes, issueRes, commitRes, secondPageRepos] = await Promise.all([
      ghFetchSafe(prSearchUrl),
      ghFetchSafe(issueSearchUrl),
      ghFetchSafe(commitSearchUrl),
      secondPageRequest,
    ]);
    const repos: GhRepo[] = [...firstPageRepos, ...secondPageRepos];

    const [prJson, issueJson, commitJson] = await Promise.all([
      prRes?.ok ? (prRes.json() as Promise<GhSearchResult>) : { total_count: 0, items: [] },
      issueRes?.ok ? (issueRes.json() as Promise<GhSearchResult>) : { total_count: 0, items: [] },
      commitRes?.ok ? (commitRes.json() as Promise<GhSearchResult>) : { total_count: 0, items: [] },
    ]);

    const searchTasks = [
      createSearchPageTask(commitSearchUrl, commitRes, commitJson),
      createSearchPageTask(prSearchUrl, prRes, prJson),
      createSearchPageTask(issueSearchUrl, issueRes, issueJson),
    ];
    await fetchAdditionalSearchPages(searchTasks);

    let pullRequests = 0;
    let issuesOpened = 0;
    let totalCommits = 0;
    const commitItems = searchTasks[0].items as GhCommitItem[];
    const prItems = searchTasks[1].items as GhIssueItem[];
    const issueItems = searchTasks[2].items as GhIssueItem[];

    // Count external open-source pull requests from all fetched search results.
    const openSourcePrCount = prItems.filter((item) => {
      const repoUrl = item.repository_url || "";
      return repoUrl && !repoUrl.toLowerCase().includes(`/repos/${login.toLowerCase()}/`);
    }).length;

    // Aggregate language bytes from non-fork repos (using /languages for top 5 active repos, fallback to repo size)
    const ownedNonForks = repos.filter((r) => !r.fork);
    const langBytes = new Map<string, number>();
    const langRepos = new Map<string, number>();

    const topForLang = ownedNonForks.slice(0, 5);
    const detailedLangResponses = await Promise.all(
      topForLang.map((r) =>
        ghFetchSafe(`https://api.github.com/repos/${r.full_name}/languages`).then((res) =>
          res?.ok ? (res.json() as Promise<Record<string, number>>) : null
        )
      )
    );

    const detailedNames = new Set<string>();
    topForLang.forEach((r, idx) => {
      const detail = detailedLangResponses[idx];
      if (detail && Object.keys(detail).length > 0) {
        detailedNames.add(r.full_name);
        for (const [lang, bytes] of Object.entries(detail)) {
          langBytes.set(lang, (langBytes.get(lang) || 0) + bytes);
          langRepos.set(lang, (langRepos.get(lang) || 0) + 1);
        }
      }
    });

    for (const r of ownedNonForks) {
      if (detailedNames.has(r.full_name) || !r.language) continue;
      const estimatedBytes = Math.max(1024, (r.size || 1) * 256);
      langBytes.set(r.language, (langBytes.get(r.language) || 0) + estimatedBytes);
      langRepos.set(r.language, (langRepos.get(r.language) || 0) + 1);
    }

    const totalBytes = Array.from(langBytes.values()).reduce((a, b) => a + b, 0);
    const languages: LanguageStat[] = Array.from(langBytes.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, bytes]) => {
        const pct = totalBytes > 0 ? Math.round((bytes * 1000) / totalBytes) / 10 : 0;
        return {
          name,
          percentage: pct,
          bytes,
          repoCount: langRepos.get(name) || 1,
          color: LANG_COLORS[name] || "#7957FF",
          quips: `${name} anchored your public repositories in ${year}.`,
        };
      });

    const topLanguage: LanguageStat = languages[0] ?? {
      name: "None recorded",
      percentage: 0,
      bytes: 0,
      repoCount: 0,
      color: "#151515",
      quips: "No public repository language statistics were recorded yet.",
    };

    // Deduplicate commits and aggregate public commit, pull request, and issue dates.
    const seenShas = new Set<string>();
    const monthCommitCounts = new Array<number>(12).fill(0);
    const monthPullRequestCounts = new Array<number>(12).fill(0);
    const monthIssueCounts = new Array<number>(12).fill(0);
    const weekdayCounts = new Array<number>(7).fill(0);
    const dayCounts = new Map<string, number>();
    const repoCommitMap = new Map<
      string,
      { count: number; meta: NonNullable<GhCommitItem["repository"]> }
    >();

    function recordActivity(
      dateValue: string | undefined,
      type: "commit" | "pull-request" | "issue"
    ): boolean {
      if (!dateValue) return false;
      const date = new Date(dateValue);
      if (Number.isNaN(date.getTime()) || date.getUTCFullYear() !== year) {
        return false;
      }

      const month = date.getUTCMonth();
      const dateKey = date.toISOString().slice(0, 10);
      dayCounts.set(dateKey, (dayCounts.get(dateKey) || 0) + 1);
      weekdayCounts[date.getUTCDay()] += 1;
      if (type === "commit") monthCommitCounts[month] += 1;
      else if (type === "pull-request") monthPullRequestCounts[month] += 1;
      else monthIssueCounts[month] += 1;
      return true;
    }

    for (const item of commitItems) {
      if (!item.sha || seenShas.has(item.sha)) continue;
      seenShas.add(item.sha);
      if (recordActivity(item.commit?.author?.date, "commit")) totalCommits += 1;
      if (item.repository?.full_name) {
        const key = item.repository.full_name;
        const prev = repoCommitMap.get(key);
        repoCommitMap.set(key, {
          count: (prev?.count || 0) + 1,
          meta: item.repository,
        });
      }
    }

    for (const item of prItems) {
      if (recordActivity(item.created_at, "pull-request")) pullRequests += 1;
    }
    for (const item of issueItems) {
      if (recordActivity(item.created_at, "issue")) issuesOpened += 1;
    }

    const heatmap = createYearHeatmap(year, dayCounts);

    // Compute the longest UTC streak across observed public contributions.
    let longestStreak = 0;
    let currentStreak = 0;
    for (const cell of heatmap) {
      if (cell.count > 0) {
        currentStreak += 1;
        if (currentStreak > longestStreak) longestStreak = currentStreak;
      } else {
        currentStreak = 0;
      }
    }

    const monthlyActivity: MonthlyActivity[] = MONTH_SHORT.map((month, idx) => ({
      month,
      commits: monthCommitCounts[idx],
      pullRequests: monthPullRequestCounts[idx],
      issues: monthIssueCounts[idx],
      contributions:
        monthCommitCounts[idx] +
        monthPullRequestCounts[idx] +
        monthIssueCounts[idx],
    }));

    const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
    const weekdayActivity: WeekdayActivity[] = weekdayOrder.map((idx) => ({
      day: WEEKDAYS_SHORT[idx],
      contributions: weekdayCounts[idx],
    }));
    const monthContributionCounts = monthlyActivity.map(
      (activity) => activity.contributions
    );

    const peakMonthIdx = monthContributionCounts.reduce(
      (best, value, idx, counts) => (value > counts[best] ? idx : best),
      0
    );
    const peakDayIdx = weekdayCounts.reduce(
      (best, val, idx, arr) => (val > arr[best] ? idx : best),
      1
    );

    const peakMonth =
      monthContributionCounts[peakMonthIdx] > 0
        ? MONTH_NAMES[peakMonthIdx]
        : "No activity";
    const peakWeekday =
      weekdayCounts[peakDayIdx] > 0 ? WEEKDAYS_FULL[peakDayIdx] : "No activity";

    // Main character repo: highest commit frequency in year or highest-pushed owned repo
    const topCommitRepo = Array.from(repoCommitMap.values()).sort(
      (a, b) => b.count - a.count
    )[0];
    const fallbackRepo = ownedNonForks.sort(
      (a, b) => b.stargazers_count - a.stargazers_count
    )[0];

    const mainCharacterRepo: HighlightRepo = topCommitRepo
      ? {
          name: topCommitRepo.meta.name || "repository",
          fullName: topCommitRepo.meta.full_name || login,
          description:
            topCommitRepo.meta.description ||
            `Most active public repository observed in ${year}.`,
          primaryLanguage: topCommitRepo.meta.language || topLanguage.name,
          commits: topCommitRepo.count,
          pullRequests: 0,
          stars: topCommitRepo.meta.stargazers_count || 0,
          isPrivate: false,
          url: topCommitRepo.meta.html_url,
        }
      : fallbackRepo
      ? {
          name: fallbackRepo.name,
          fullName: fallbackRepo.full_name,
          description:
            fallbackRepo.description || "Public repository owned on GitHub.",
          primaryLanguage: fallbackRepo.language || topLanguage.name,
          commits: 0,
          pullRequests: 0,
          stars: fallbackRepo.stargazers_count,
          isPrivate: false,
          url: fallbackRepo.html_url,
        }
      : {
          name: "no-public-repos",
          fullName: `${login}/no-public-repos`,
          description: `No public repositories found for @${login}.`,
          primaryLanguage: "None",
          commits: 0,
          pullRequests: 0,
          stars: 0,
          isPrivate: false,
        };

    const reposTouched = Math.max(
      repoCommitMap.size,
      ownedNonForks.filter((r) => r.pushed_at?.startsWith(String(year))).length
    );
    const totalContributions = totalCommits + pullRequests + issuesOpened;

    const personality = classifyDeveloperPersonality({
      totalCommits,
      repositoriesTouched: reposTouched,
      pullRequests,
      openSourcePrCount,
      collaboratorsCount: 0,
      activeLanguageCount: languages.length,
      topLanguageShare: topLanguage.percentage,
      topLanguageName: topLanguage.name,
      peakMonthContributions: monthContributionCounts[peakMonthIdx],
      averageMonthContributions: totalContributions / 12 || 0,
      longestStreakDays: dayCounts.size > 0 ? longestStreak : null,
      issuesOpened,
    });

    const langsOver3Pct = languages.filter((l) => l.percentage >= 3).length;
    const longestInactiveGap =
      dayCounts.size > 0 ? computeLongestInactiveGapDays(heatmap) : null;
    const achievements = evaluateAchievements({
      commits: totalCommits,
      activeLanguagesOver3Pct: langsOver3Pct,
      openSourcePrCount,
      longestStreakDays: dayCounts.size > 0 ? longestStreak : null,
      longestInactiveGapDays: longestInactiveGap,
      activeDays: dayCounts.size,
      repositoriesTouched: reposTouched,
      pullRequests,
      mainRepoCommits: mainCharacterRepo.commits,
    });

    const searchCoverageNote = searchTasks.every((task) => task.complete)
      ? ""
      : " Daily distribution may be incomplete if GitHub Search pagination was rate limited or exceeded its 1,000-result cap.";

    const baseRecap: AnnualRecapData = {
      year,
      isDemo: false,
      generatedAt: new Date().toISOString(),
      user: {
        username: login,
        displayName,
        avatarUrl,
        memberSinceYear,
        includePrivateRepos: false,
      },
      totals: {
        commits: totalCommits,
        contributions: totalContributions,
        repositoriesTouched: reposTouched,
        pullRequests,
        issuesOpened,
        longestStreakDays: dayCounts.size > 0 ? longestStreak : null,
        longestInactiveGapDays: longestInactiveGap,
        activeDays: dayCounts.size,
      },
      metricDefinitions: {
        commits:
          `Public commits authored in ${year} via GitHub Commit Search API.${searchCoverageNote}`,
        contributions:
          `Sum of public authored commits, pull requests, and opened issues recorded via GitHub public REST API.${searchCoverageNote} Connect OAuth for GitHub's full contribution calendar and private activity.`,
        pullRequests: `Public pull requests authored by you in ${year}.`,
        issues: `Public issues opened by you in ${year}.`,
        streak:
          `Consecutive UTC calendar days with observed public contributions in ${year}.`,
      },
      topLanguage,
      languages,
      monthlyActivity,
      weekdayActivity,
      heatmap,
      peakMonth,
      peakWeekday,
      mainCharacterRepo,
      collaborators: [],
      openSourcePrCount,
      personality,
      plotTwist: {
        headline:
          totalCommits > 0
            ? `${peakMonth.toUpperCase()} PUBLIC SURGE`
            : "STEALTH OR FRESH START",
        detail:
          totalCommits > 0
            ? `Across ${reposTouched} active public repositories, ${topLanguage.name} led your stack at ${topLanguage.percentage.toFixed(1)}% while ${peakMonth} stood out in your ${year} activity.`
            : `No public ${year} commits were found for @${login}. Connect GitHub OAuth if your activity lives in private repositories.`,
        metricLabel: "Public Commits",
        metricValue: `${totalCommits.toLocaleString()} in ${year}`,
      },
      achievements,
      roasts: [],
      yearComparisons: [
        {
          year,
          totalCommits,
          totalContributions,
          topLanguage: topLanguage.name,
          repositoriesTouched: reposTouched,
          archetype: personality.title,
        },
      ],
    };

    const recap: AnnualRecapData = {
      ...baseRecap,
      roasts: buildMultiCategoryRoasts(baseRecap),
      starterPack: buildStarterPack(baseRecap),
      confessions: buildCodingConfessions(baseRecap),
    };

    PROFILE_CACHE.set(cacheKey, { data: recap, expiresAt: Date.now() + CACHE_TTL_MS });
    return NextResponse.json(recap);
  } catch {
    return NextResponse.json(
      {
        code: "network_error",
        message:
          "Could not reach api.github.com from this environment. Check network access or try Demo Mode.",
      },
      { status: 502 }
    );
  }
}
