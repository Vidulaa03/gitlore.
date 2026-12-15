import {
  classifyPersonality,
  computeLongestInactiveGapDays,
  computeLongestUtcStreak,
  evaluateAchievements,
  findPeakMonth,
  findPeakWeekday,
} from "./engines.js";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function safeNumber(value) {
  return Number.isFinite(Number(value)) ? Number(value) : 0;
}

function createHeatmap(calendar) {
  const heatmap = [];
  const monthContributions = new Map(MONTHS.map((month) => [month, 0]));
  const weekdayContributions = new Map(WEEKDAYS_SHORT.map((day) => [day, 0]));
  let activeDays = 0;

  for (const week of calendar?.weeks || []) {
    for (const day of week.contributionDays || []) {
      const count = safeNumber(day.contributionCount);
      if (count > 0) activeDays++;
      const level = count === 0 ? 0 : count <= 3 ? 1 : count <= 7 ? 2 : count <= 12 ? 3 : 4;
      heatmap.push({ date: day.date, count, level });
      const date = new Date(`${day.date}T00:00:00.000Z`);
      const month = MONTHS[date.getUTCMonth()];
      const weekday = WEEKDAYS_SHORT[date.getUTCDay()];
      monthContributions.set(month, monthContributions.get(month) + count);
      weekdayContributions.set(weekday, weekdayContributions.get(weekday) + count);
    }
  }

  return { heatmap, monthContributions, weekdayContributions, activeDays };
}

function createLanguages(user, includePrivateRepos, year) {
  const bytesByLanguage = new Map();
  const reposByLanguage = new Map();
  const colorsByLanguage = new Map();
  for (const repo of user.repositories?.nodes || []) {
    if (!includePrivateRepos && repo.isPrivate) continue;
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node?.name;
      if (!name) continue;
      bytesByLanguage.set(name, (bytesByLanguage.get(name) || 0) + safeNumber(edge.size));
      reposByLanguage.set(name, (reposByLanguage.get(name) || 0) + 1);
      if (!colorsByLanguage.has(name)) colorsByLanguage.set(name, edge.node.color || "#7957FF");
    }
  }

  const totalBytes = [...bytesByLanguage.values()].reduce((total, bytes) => total + bytes, 0);
  const languages = [...bytesByLanguage.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      percentage: totalBytes > 0 ? Math.round((bytes * 1000) / totalBytes) / 10 : 0,
      bytes,
      repoCount: reposByLanguage.get(name) || 1,
      color: colorsByLanguage.get(name) || "#7957FF",
      quips: `Your go-to syntax in ${year}.`,
    }));

  const topLanguage = languages[0] || {
    name: "None recorded",
    percentage: 0,
    bytes: 0,
    repoCount: 0,
    color: "#151515",
    quips: "No language bytes recorded in accessible repositories yet.",
  };
  return { languages, topLanguage };
}

function getMainCharacterRepo(contributions, topLanguage, year) {
  const byRepo = contributions.commitContributionsByRepository || [];
  const best = byRepo.reduce((currentBest, current) => {
    const currentCount = safeNumber(current.contributions?.totalCount);
    const bestCount = safeNumber(currentBest?.contributions?.totalCount);
    return currentBest === null || currentCount > bestCount ? current : currentBest;
  }, null);

  if (!best) {
    return {
      repoCount: 0,
      repo: {
        name: "no-repos-yet",
        fullName: "none",
        description: `No repository commits found in ${year}.`,
        primaryLanguage: topLanguage.name,
        commits: 0,
        pullRequests: 0,
        stars: 0,
        isPrivate: false,
        url: null,
      },
    };
  }

  const repo = best.repository || {};
  const isPrivate = Boolean(repo.isPrivate);
  return {
    repoCount: byRepo.length,
    repo: {
      name: isPrivate ? "private-project" : repo.name || "repo",
      fullName: isPrivate ? "private/hidden-name" : repo.nameWithOwner || "repo",
      description: repo.description || `Most active repository in ${year}.`,
      primaryLanguage: repo.primaryLanguage?.name || topLanguage.name,
      commits: safeNumber(best.contributions?.totalCount),
      pullRequests: 0,
      stars: safeNumber(repo.stargazerCount),
      isPrivate,
      url: isPrivate ? null : repo.url || null,
    },
  };
}

export function generateAnnualRecap({ user, account, year }) {
  const contributions = user.contributionsCollection || {};
  const calendar = contributions.contributionCalendar || {};
  const { heatmap, monthContributions, weekdayContributions, activeDays } =
    createHeatmap(calendar);
  const monthlyActivity = MONTHS.map((month) => ({
    month: MONTHS_SHORT[MONTHS.indexOf(month)],
    commits: 0,
    pullRequests: 0,
    issues: 0,
    contributions: monthContributions.get(month),
  }));
  const weekdayActivity = WEEKDAYS_SHORT.slice(1)
    .concat(WEEKDAYS_SHORT[0])
    .map((day) => ({
      day,
      contributions: weekdayContributions.get(day),
    }));

  const { languages, topLanguage } = createLanguages(
    user,
    account.include_private_repos,
    year,
  );
  const { repo: mainCharacterRepo, repoCount: repositoriesTouched } =
    getMainCharacterRepo(contributions, topLanguage, year);
  const longestStreakDays = computeLongestUtcStreak(heatmap);
  const longestInactiveGapDays = computeLongestInactiveGapDays(heatmap);
  const peakMonth = findPeakMonth(heatmap);
  const peakWeekday = findPeakWeekday(heatmap);
  const peakMonthContributions = Math.max(...monthContributions.values(), 0);
  const totalContributions = safeNumber(calendar.totalContributions);
  const commits = safeNumber(contributions.totalCommitContributions);
  const pullRequests = safeNumber(contributions.totalPullRequestContributions);
  const issuesOpened = safeNumber(contributions.totalIssueContributions);
  const activeLanguagesOver3Pct = languages.filter((language) => language.percentage >= 3).length;
  const personality = classifyPersonality({
    totalCommits: commits,
    repositoriesTouched,
    pullRequests,
    openSourcePrCount: 0,
    collaboratorsCount: 0,
    activeLanguageCount: languages.length,
    topLanguageShare: topLanguage.percentage,
    topLanguageName: topLanguage.name,
    peakMonthContributions,
    averageMonthContributions: totalContributions / 12,
    longestStreakDays,
    issuesOpened,
  });
  const achievements = evaluateAchievements({
    commits,
    activeLanguagesOver3Pct,
    openSourcePrCount: 0,
    longestStreakDays,
    longestInactiveGapDays,
    activeDays,
    repositoriesTouched,
    pullRequests,
    mainRepoCommits: mainCharacterRepo.commits,
  });
  const sinceYear = Number.parseInt(user.createdAt?.slice(0, 4) || "2024", 10) || 2024;

  return {
    year,
    isDemo: false,
    generatedAt: new Date().toISOString(),
    user: {
      username: account.username,
      displayName: account.display_name || account.username,
      avatarUrl: account.avatar_url,
      memberSinceYear: sinceYear,
      includePrivateRepos: account.include_private_repos,
    },
    totals: {
      commits,
      contributions: totalContributions,
      repositoriesTouched,
      pullRequests,
      issuesOpened,
      longestStreakDays,
      activeDays,
    },
    metricDefinitions: {
      commits: `Commit contributions recorded by GitHub in ${year}.`,
      contributions: "GitHub contribution calendar total (commits, PRs, issues, reviews).",
      pullRequests: `Pull requests authored in ${year}.`,
      issues: `Issues opened in ${year}.`,
      streak: "Consecutive UTC calendar days with at least one recorded contribution.",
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
    openSourcePrCount: 0,
    personality,
    plotTwist: {
      headline: `${peakMonth.toUpperCase()} MOMENTUM SURGE`,
      detail: `Your peak contribution wave landed in ${peakMonth} with ${peakMonthContributions} recorded contributions across UTC calendar days.`,
      metricLabel: "Peak Month Total",
      metricValue: `${peakMonthContributions} contributions`,
    },
    achievements,
    roasts: [
      {
        intensity: "mild",
        headline: `${repositoriesTouched} repos touched in ${year}`,
        roast: `You touched ${repositoriesTouched} repositories this year while ${mainCharacterRepo.name} carried ${mainCharacterRepo.commits} commits.`,
        receipt: `${mainCharacterRepo.commits} commits in top repo`,
      },
      {
        intensity: "spicy",
        headline: `${peakMonth} took over your calendar`,
        roast: `${peakMonthContributions} contributions in ${peakMonth} while the rest of the year tried to keep up.`,
        receipt: `Peak month: ${peakMonth}`,
      },
      {
        intensity: "unhinged",
        headline: `${topLanguage.name} loyalist`,
        roast: `${topLanguage.percentage}% of your measurable codebase speaks ${topLanguage.name}.`,
        receipt: `${languages.length} languages detected`,
      },
    ],
    yearComparisons: [
      {
        year,
        totalCommits: commits,
        totalContributions,
        topLanguage: topLanguage.name,
        repositoriesTouched,
        archetype: personality.title,
      },
    ],
  };
}
