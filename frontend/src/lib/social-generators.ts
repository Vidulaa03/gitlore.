import type {
  AnnualRecapData,
  CodingConfession,
  HeatmapCell,
  RoastCategoryItem,
  RoastLine,
  StarterPackItem,
} from "@/types/gitlore";

export function computeLongestInactiveGapDays(cells: HeatmapCell[]): number {
  if (!cells || cells.length === 0) return 0;
  let sawFirstActive = false;
  let currentGap = 0;
  let maxGap = 0;

  for (const c of cells) {
    if (c.count > 0) {
      if (sawFirstActive && currentGap > maxGap) {
        maxGap = currentGap;
      }
      sawFirstActive = true;
      currentGap = 0;
    } else if (sawFirstActive) {
      currentGap += 1;
    }
  }
  return maxGap;
}

export function buildStarterPack(recap: AnnualRecapData): StarterPackItem[] {
  const repos = recap.totals.repositoriesTouched;
  const secondaryLang = recap.languages[1]?.name ?? recap.topLanguage.name;
  const pendingCount = Math.max(3, repos - 1);

  return [
    {
      title: "One more project",
      subtitle: `${repos} repos touched`,
      sticker: "NEW REPO",
      accent: "orange",
      icon: "folder",
    },
    {
      title: "New language unlocked",
      subtitle: `${recap.topLanguage.name} + ${secondaryLang}`,
      sticker: `${recap.languages.length} LANGS`,
      accent: "purple",
      icon: "code",
    },
    {
      title: `${pendingCount} ideas pending`,
      subtitle: `Main star: ${recap.mainCharacterRepo.name}`,
      sticker: "WIP FOREVER",
      accent: "pink",
      icon: "flame",
    },
    {
      title: "Just one more commit",
      subtitle: `Peak: ${recap.peakMonth} · ${recap.peakWeekday}`,
      sticker: "2 AM MODE",
      accent: "lime",
      icon: "clock",
    },
  ];
}

export function buildMultiCategoryRoasts(recap: AnnualRecapData): RoastLine[] {
  const repos = recap.totals.repositoriesTouched;
  const mainRepo = recap.mainCharacterRepo;
  const topLang = recap.topLanguage;
  const commits = recap.totals.commits;
  const peakMonthData = recap.monthlyActivity.reduce(
    (best, m) => (m.contributions > best.contributions ? m : best),
    recap.monthlyActivity[0] ?? { month: recap.peakMonth, contributions: 0 }
  );
  const quietMonthData = recap.monthlyActivity.reduce(
    (low, m) => (m.contributions < low.contributions ? m : low),
    recap.monthlyActivity[0] ?? { month: "July", contributions: 0 }
  );

  const buildCategories = (
    intensity: RoastLine["intensity"]
  ): RoastCategoryItem[] => {
    const tonePrefix =
      intensity === "mild"
        ? "Playfully noting:"
        : intensity === "spicy"
        ? "Look closely:"
        : "No sugarcoating:";

    return [
      {
        category: "commitment_issues",
        label: "Your Commitment Issues",
        headline:
          repos <= 1
            ? "Monogamous to a single repo"
            : `${repos} repos and how many got finished?`,
        roast:
          repos <= 1
            ? `${tonePrefix} ${repos} active repository all year. Either ultra-focused or terrified of clicking 'New Repository'.`
            : `${tonePrefix} You jumped across ${repos} repositories while ${mainRepo.name} soaked up ${mainRepo.commits} commits. The other ${repos - 1} are basically digital sticky notes.`,
        receipt: `${mainRepo.commits} commits in ${mainRepo.name} vs ${repos} total repos`,
      },
      {
        category: "language_obsession",
        label: "Your Language Obsession",
        headline: `${topLang.name} is holding your keyboard hostage`,
        roast:
          topLang.percentage >= 50
            ? `${tonePrefix} ${topLang.percentage.toFixed(1)}% ${topLang.name}. Blink twice if the compiler won't let you try another syntax.`
            : `${tonePrefix} ${recap.languages.length} different languages led by ${topLang.name} (${topLang.percentage.toFixed(1)}%). You switch stacks faster than browser tabs.`,
        receipt: `${topLang.name} (${topLang.percentage.toFixed(1)}%) · ${recap.languages.length} languages`,
      },
      {
        category: "repo_graveyard",
        label: "Your Repository Graveyard",
        headline: "Side quests left in the wild",
        roast:
          repos > 5
            ? `${tonePrefix} Between ${repos} active repos and ${recap.totals.issuesOpened} issues opened, half of your folders probably still say 'initial commit + TODO'.`
            : `${tonePrefix} Only ${repos} repositories touched — lean graveyard, though ${mainRepo.name} definitely carries the weight.`,
        receipt: `${repos} repos touched · ${recap.totals.issuesOpened} issues opened`,
      },
      {
        category: "commit_habits",
        label: "Your Commit Habits",
        headline: `${commits.toLocaleString()} commits & a ${recap.totals.longestStreakDays ?? 0}-day streak`,
        roast:
          commits === 0
            ? `${tonePrefix} Zero public commits recorded for ${recap.year}. Either stealth mode or your keyboard enjoyed a sabbatical.`
            : `${tonePrefix} ${commits.toLocaleString()} commits across ${recap.totals.activeDays} active days. ${recap.peakWeekday}s clearly fear your git push.`,
        receipt: `${commits.toLocaleString()} commits · Peak day: ${recap.peakWeekday}`,
      },
      {
        category: "chaotic_month",
        label: "Your Most Chaotic Coding Month",
        headline: `${recap.peakMonth} took over your calendar`,
        roast: `${tonePrefix} ${peakMonthData.contributions} contributions in ${recap.peakMonth} vs ${quietMonthData.contributions} in ${quietMonthData.month}. Sudden hyperfixation detected.`,
        receipt: `${recap.peakMonth}: ${peakMonthData.contributions} vs ${quietMonthData.month}: ${quietMonthData.contributions}`,
      },
    ];
  };

  return (["mild", "spicy", "unhinged"] as const).map((intensity) => {
    const categories = buildCategories(intensity);
    const lead =
      intensity === "mild"
        ? categories[0]
        : intensity === "spicy"
        ? categories[4]
        : categories[1];
    return {
      intensity,
      headline: lead.headline,
      roast: lead.roast,
      receipt: lead.receipt,
      categories,
    };
  });
}

export function buildCodingConfessions(
  recap: AnnualRecapData
): CodingConfession[] {
  const repos = recap.totals.repositoriesTouched;
  const attentionSpans = Math.max(1, Math.min(repos, Math.ceil(repos / 6)));

  return [
    {
      id: "conf-repos",
      confession:
        repos > 3
          ? `I have ${repos} repositories and apparently ${attentionSpans} attention spans.`
          : `I only touched ${repos} repositories because picking a project name takes 3 hours.`,
      receipt: `${repos} active repositories in ${recap.year}`,
      isGeneratedCommentary: true,
    },
    {
      id: "conf-started",
      confession:
        recap.totals.commits > recap.totals.pullRequests * 10
          ? "Started more features directly on main than I care to admit."
          : "Started more projects than I finished — and I'd do it again.",
      receipt: `${recap.totals.commits.toLocaleString()} commits · ${recap.totals.pullRequests} PRs`,
      isGeneratedCommentary: true,
    },
    {
      id: "conf-lang",
      confession: `Told myself I'd keep things simple, then spent ${recap.topLanguage.percentage.toFixed(0)}% of my year writing ${recap.topLanguage.name}.`,
      receipt: `Top language: ${recap.topLanguage.name} (${recap.topLanguage.percentage.toFixed(1)}%)`,
      isGeneratedCommentary: true,
    },
    {
      id: "conf-peak",
      confession: `${recap.peakMonth} was supposed to be a chill month. Instead it became my entire personality.`,
      receipt: `Peak era: ${recap.peakMonth} (${recap.peakWeekday}s)`,
      isGeneratedCommentary: true,
    },
  ];
}

export interface GroupChallengePayload {
  challenger: string;
  archetype: string;
  commits: number;
  topLanguage: string;
  arcadeScore?: number;
  gameName?: string;
}

export function encodeGroupChallenge(payload: GroupChallengePayload): string {
  const json = JSON.stringify(payload);
  if (typeof window === "undefined") return "";
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeGroupChallenge(
  encoded: string | null
): GroupChallengePayload | null {
  if (!encoded) return null;
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    const parsed = JSON.parse(json) as GroupChallengePayload;
    if (!parsed || typeof parsed.challenger !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}
