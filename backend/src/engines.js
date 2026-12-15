const archetypes = [
  {
    id: "THE_SIDE_QUEST_ADDICT",
    title: "THE SIDE QUEST ADDICT",
    tagline: "You came to build one project. You left with seven unfinished ideas.",
    dominantColor: "orange",
  },
  {
    id: "THE_MASTER_BUILDER",
    title: "THE MASTER BUILDER",
    tagline: "You love creating bigger projects that everything else orbits around.",
    dominantColor: "purple",
  },
  {
    id: "THE_2AM_CLUB",
    title: "THE 2 AM CLUB",
    tagline: "Your sleep schedule and GitHub activity are not on speaking terms.",
    dominantColor: "black",
  },
  {
    id: "THE_GROUP_PROJECT_SURVIVOR",
    title: "THE GROUP PROJECT SURVIVOR",
    tagline: "You actually merge PRs and ship with other developers without rage-quitting.",
    dominantColor: "lime",
  },
  {
    id: "THE_LANGUAGE_HOPPER",
    title: "THE LANGUAGE HOPPER",
    tagline: "One language was never going to be enough for you.",
    dominantColor: "pink",
  },
  {
    id: "THE_FIX_IT_FREAK",
    title: "THE FIX-IT FREAK",
    tagline: "You keep revisiting and improving projects until every edge case behaves.",
    dominantColor: "lime",
  },
  {
    id: "THE_ONE_PERSON_ARMY",
    title: "THE ONE-PERSON ARMY",
    tagline: "No committee, no standups — you do most of your project work independently.",
    dominantColor: "orange",
  },
];

export function computeLongestUtcStreak(cells) {
  if (!cells?.length) return null;
  const sorted = [...cells].sort((a, b) => a.date.localeCompare(b.date));
  let best = 0;
  let current = 0;
  let previousDate = null;

  for (const cell of sorted) {
    const date = new Date(`${cell.date}T00:00:00.000Z`);
    const previous = previousDate && new Date(`${previousDate}T00:00:00.000Z`);
    if (cell.count > 0) {
      current =
        previous && date.getTime() - previous.getTime() === 86_400_000
          ? current + 1
          : 1;
      best = Math.max(best, current);
    } else {
      current = 0;
    }
    previousDate = cell.date;
  }
  return best;
}

export function computeLongestInactiveGapDays(cells) {
  if (!cells?.length) return 0;
  let sawFirstActive = false;
  let currentGap = 0;
  let maxGap = 0;
  for (const cell of [...cells].sort((a, b) => a.date.localeCompare(b.date))) {
    if (cell.count > 0) {
      if (sawFirstActive) maxGap = Math.max(maxGap, currentGap);
      sawFirstActive = true;
      currentGap = 0;
    } else if (sawFirstActive) {
      currentGap++;
    }
  }
  return maxGap;
}

const monthNames = [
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
const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekdayShortNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function peakFromCells(cells, getKey, keys, emptyLabel) {
  if (!cells?.length) return "Unavailable";
  const counts = new Map(keys.map((key) => [key, 0]));
  for (const cell of cells) counts.set(getKey(cell), (counts.get(getKey(cell)) || 0) + cell.count);
  let peakKey = keys[0];
  for (const key of keys) {
    if (counts.get(key) > counts.get(peakKey)) peakKey = key;
  }
  return counts.get(peakKey) > 0 ? peakKey : emptyLabel;
}

export function findPeakMonth(cells) {
  return peakFromCells(
    cells,
    (cell) => monthNames[new Date(`${cell.date}T00:00:00.000Z`).getUTCMonth()],
    monthNames,
    "No activity",
  );
}

export function findPeakWeekday(cells) {
  return peakFromCells(
    cells,
    (cell) => {
      const weekday = new Date(`${cell.date}T00:00:00.000Z`).getUTCDay();
      return weekdayNames[(weekday + 6) % 7];
    },
    weekdayNames,
    "No activity",
  );
}

export function classifyPersonality(input) {
  const scores = new Map(archetypes.map(({ id }) => [id, 0]));
  const add = (id, amount) => scores.set(id, scores.get(id) + amount);
  const {
    repositoriesTouched,
    pullRequests,
    openSourcePrCount,
    collaboratorsCount,
    activeLanguageCount,
    topLanguageShare,
    topLanguageName,
    peakMonthContributions,
    averageMonthContributions,
    longestStreakDays,
    issuesOpened,
  } = input;

  if (repositoriesTouched >= 15) add("THE_SIDE_QUEST_ADDICT", 36);
  if (activeLanguageCount >= 4) add("THE_LANGUAGE_HOPPER", 40);
  else if (activeLanguageCount >= 3) add("THE_LANGUAGE_HOPPER", 22);

  const surgeRatio =
    averageMonthContributions > 0 ? peakMonthContributions / averageMonthContributions : 1;
  if (surgeRatio >= 1.75) {
    add("THE_SIDE_QUEST_ADDICT", 24);
    add("THE_2AM_CLUB", 30);
  }
  if (pullRequests >= 30 || collaboratorsCount >= 2) {
    add("THE_GROUP_PROJECT_SURVIVOR", 38);
  }
  if (openSourcePrCount >= 5) add("THE_GROUP_PROJECT_SURVIVOR", 22);
  if (topLanguageShare >= 55 && repositoriesTouched <= 15) {
    add("THE_MASTER_BUILDER", 36);
  }
  if (pullRequests >= 20 && issuesOpened >= 12) {
    add("THE_MASTER_BUILDER", 20);
    add("THE_FIX_IT_FREAK", 24);
  }
  if (longestStreakDays != null && longestStreakDays >= 14) {
    add("THE_FIX_IT_FREAK", 34);
  }
  if (collaboratorsCount <= 1 && repositoriesTouched >= 3) {
    add("THE_ONE_PERSON_ARMY", 42);
  }
  add("THE_SIDE_QUEST_ADDICT", Math.min(20, repositoriesTouched));
  add("THE_MASTER_BUILDER", Math.min(18, Math.round(topLanguageShare / 4)));

  const ranked = archetypes
    .map((archetype) => ({ archetype, score: scores.get(archetype.id) }))
    .sort((a, b) => b.score - a.score);
  const primary = ranked[0].archetype;
  const secondary = ranked[1].score >= ranked[0].score * 0.72 ? ranked[1].archetype : null;
  const hybridTitle = secondary
    ? `${primary.title} × ${secondary.title.replace("THE ", "")}`
    : undefined;

  return {
    primary: primary.id,
    title: primary.title,
    ...(hybridTitle ? { hybridTitle } : {}),
    ...(secondary ? { secondary: secondary.id } : {}),
    tagline: primary.tagline,
    description: `Observed across ${repositoriesTouched} repositories and ${activeLanguageCount} active languages with ${pullRequests} pull requests. Derived strictly from activity patterns.`,
    disclaimer:
      "Playful GitWrapped archetype derived transparently from observable repository, language, and PR distribution — never a scientific metric or measure of engineering ability.",
    dominantColor: primary.dominantColor,
    evidence: [
      { signal: "Project Breadth", value: `${repositoriesTouched} active repositories`, weight: 0.35 },
      {
        signal: "Language Hopping",
        value: `${activeLanguageCount} languages (${topLanguageName} ${Math.round(topLanguageShare)}%)`,
        weight: 0.35,
      },
      {
        signal: "Collab Footprint",
        value: `${pullRequests} PRs · ${openSourcePrCount} external OSS PRs`,
        weight: 0.3,
      },
    ],
  };
}

export function evaluateAchievements(input) {
  const {
    commits,
    activeLanguagesOver3Pct,
    openSourcePrCount,
    longestStreakDays,
    longestInactiveGapDays,
    activeDays,
    repositoriesTouched,
    pullRequests,
    mainRepoCommits,
  } = input;
  const streak = longestStreakDays || 0;
  const gap = longestInactiveGapDays || 0;

  return [
    {
      id: "touch-grass",
      code: "STREAK-14",
      name: "Touch Grass Eventually",
      description: "Maintained a consecutive daily contribution streak of 14+ UTC days.",
      criteria: "Longest streak ≥ 14 consecutive UTC days",
      unlocked: streak >= 14,
      progressLabel: longestStreakDays != null ? `${streak} / 14 days` : "Unavailable",
      tier: "gold",
      accent: "lime",
    },
    {
      id: "serial-starter",
      code: "REPO-15",
      name: "Serial Project Starter",
      description: "Created or pushed code across 15+ repositories in a single year.",
      criteria: "≥ 15 active repositories",
      unlocked: repositoriesTouched >= 15,
      progressLabel: `${repositoriesTouched} / 15 repos`,
      tier: "silver",
      accent: "orange",
    },
    {
      id: "language-commitment-issues",
      code: "LANG-4",
      name: "Language Commitment Issues",
      description: "Explored 4 or more distinct programming languages (≥ 3% share each).",
      criteria: "≥ 4 languages with ≥ 3% byte share",
      unlocked: activeLanguagesOver3Pct >= 4,
      progressLabel: `${activeLanguagesOver3Pct} / 4 languages`,
      tier: "gold",
      accent: "pink",
    },
    {
      id: "pr-magnet",
      code: "PR-30",
      name: "Pull Request Magnet",
      description: "Authored 30 or more pull requests across accessible repositories.",
      criteria: "≥ 30 authored pull requests",
      unlocked: pullRequests >= 30,
      progressLabel: `${pullRequests} / 30 PRs`,
      tier: "silver",
      accent: "purple",
    },
    {
      id: "comeback-kid",
      code: "GAP-14",
      name: "The Comeback Kid",
      description: "Returned to ship code after an inactive break of 14+ consecutive days.",
      criteria: "Returned after ≥ 14 inactive UTC days between commits",
      unlocked: commits > 0 && gap >= 14,
      progressLabel: `${gap} / 14 gap days`,
      tier: "bronze",
      accent: "orange",
    },
    {
      id: "consistency-is-key",
      code: "DAYS-150",
      name: "Consistency Is Key",
      description: "Showed up across at least 150 active UTC calendar days this year.",
      criteria: "≥ 150 active days recorded",
      unlocked: activeDays >= 150,
      progressLabel: `${activeDays} / 150 active days`,
      tier: "gold",
      accent: "lime",
    },
    {
      id: "main-character-energy",
      code: "MAIN-500",
      name: "Main Character Energy",
      description: "Hit 500+ total commits or 150+ commits in your flagship repository.",
      criteria: "≥ 500 total commits OR ≥ 150 commits in top repo",
      unlocked: commits >= 500 || mainRepoCommits >= 150,
      progressLabel: `${commits} / 500 commits`,
      tier: "mythic",
      accent: "purple",
    },
    {
      id: "open-source-enjoyer",
      code: "OSS-5",
      name: "Open Source Enjoyer",
      description: "Opened 5 or more pull requests in external public community projects.",
      criteria: "≥ 5 external public PRs",
      unlocked: openSourcePrCount >= 5,
      progressLabel: `${openSourcePrCount} / 5 external PRs`,
      tier: "mythic",
      accent: "pink",
    },
  ];
}
