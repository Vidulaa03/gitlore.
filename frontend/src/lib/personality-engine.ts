import type {
  ArchetypeId,
  BrandColor,
  DeveloperPersonality,
  PersonalitySignal,
} from "@/types/gitlore";

export interface PersonalityInput {
  totalCommits: number;
  repositoriesTouched: number;
  pullRequests: number;
  openSourcePrCount: number;
  collaboratorsCount: number;
  activeLanguageCount: number;
  topLanguageShare: number;
  topLanguageName: string;
  peakMonthContributions: number;
  averageMonthContributions: number;
  longestStreakDays: number | null;
  issuesOpened: number;
}

interface ArchetypeMeta {
  title: string;
  tagline: string;
  description: string;
  dominantColor: BrandColor;
}

export const ARCHETYPE_CATALOG: Record<ArchetypeId, ArchetypeMeta> = {
  THE_SIDE_QUEST_ADDICT: {
    title: "THE SIDE QUEST ADDICT",
    tagline:
      "You came to build one project. You left with seven unfinished ideas.",
    description:
      "You start lots of different experiments across repositories, chasing curiosity wherever a fresh repo leads.",
    dominantColor: "orange",
  },
  THE_MASTER_BUILDER: {
    title: "THE MASTER BUILDER",
    tagline:
      "You love creating bigger projects that everything else orbits around.",
    description:
      "Your activity concentrates around flagship repositories, thoughtful pull requests, and deliberate long-term architecture.",
    dominantColor: "purple",
  },
  THE_2AM_CLUB: {
    title: "THE 2 AM CLUB",
    tagline:
      "Your sleep schedule and GitHub activity are not on speaking terms.",
    description:
      "Your commits land in intense seasonal bursts and sudden momentum waves when everyone else has already logged off.",
    dominantColor: "black",
  },
  THE_GROUP_PROJECT_SURVIVOR: {
    title: "THE GROUP PROJECT SURVIVOR",
    tagline:
      "You actually merge PRs and ship with other developers without rage-quitting.",
    description:
      "High pull request activity, shared repositories, and regular reviews define your year. You turn solo code into multiplayer builds.",
    dominantColor: "lime",
  },
  THE_LANGUAGE_HOPPER: {
    title: "THE LANGUAGE HOPPER",
    tagline: "One language was never going to be enough for you.",
    description:
      "You keep trying new coding languages and jumping across ecosystems like most people switch browser tabs.",
    dominantColor: "pink",
  },
  THE_FIX_IT_FREAK: {
    title: "THE FIX-IT FREAK",
    tagline:
      "You keep revisiting and improving projects until every edge case behaves.",
    description:
      "Your year is marked by relentless streaks, issue-squashing discipline, and polishing repositories long after v1 ships.",
    dominantColor: "lime",
  },
  THE_ONE_PERSON_ARMY: {
    title: "THE ONE-PERSON ARMY",
    tagline:
      "No committee, no standups, you do most of your project work independently.",
    description:
      "You kept your head down and built solo, carrying ideas straight from initial commit to working release on your own terms.",
    dominantColor: "orange",
  },
};

export function classifyDeveloperPersonality(
  input: PersonalityInput
): DeveloperPersonality {
  const scores: Record<ArchetypeId, number> = {
    THE_SIDE_QUEST_ADDICT: 0,
    THE_MASTER_BUILDER: 0,
    THE_2AM_CLUB: 0,
    THE_GROUP_PROJECT_SURVIVOR: 0,
    THE_LANGUAGE_HOPPER: 0,
    THE_FIX_IT_FREAK: 0,
    THE_ONE_PERSON_ARMY: 0,
  };

  if (input.repositoriesTouched >= 15) scores.THE_SIDE_QUEST_ADDICT += 36;
  if (input.activeLanguageCount >= 4) scores.THE_LANGUAGE_HOPPER += 40;
  else if (input.activeLanguageCount >= 3) scores.THE_LANGUAGE_HOPPER += 22;

  const surgeRatio =
    input.averageMonthContributions > 0
      ? input.peakMonthContributions / input.averageMonthContributions
      : 1;
  if (surgeRatio >= 1.75) {
    scores.THE_SIDE_QUEST_ADDICT += 24;
    scores.THE_2AM_CLUB += 30;
  }

  if (input.pullRequests >= 30 || input.collaboratorsCount >= 2) {
    scores.THE_GROUP_PROJECT_SURVIVOR += 38;
  }
  if (input.openSourcePrCount >= 5) {
    scores.THE_GROUP_PROJECT_SURVIVOR += 22;
  }

  if (input.topLanguageShare >= 55 && input.repositoriesTouched <= 15) {
    scores.THE_MASTER_BUILDER += 36;
  }
  if (input.pullRequests >= 20 && input.issuesOpened >= 12) {
    scores.THE_MASTER_BUILDER += 20;
    scores.THE_FIX_IT_FREAK += 24;
  }

  if ((input.longestStreakDays ?? 0) >= 14) {
    scores.THE_FIX_IT_FREAK += 34;
  }

  if (input.collaboratorsCount <= 1 && input.repositoriesTouched >= 3) {
    scores.THE_ONE_PERSON_ARMY += 42;
  }

  scores.THE_SIDE_QUEST_ADDICT += Math.min(20, input.repositoriesTouched);
  scores.THE_MASTER_BUILDER += Math.min(18, Math.round(input.topLanguageShare / 4));

  const ranked = (Object.entries(scores) as [ArchetypeId, number][]).sort(
    (a, b) => b[1] - a[1]
  );

  const primary = ranked[0][0];
  const secondaryCandidate = ranked[1];
  const hasHybrid = secondaryCandidate[1] >= ranked[0][1] * 0.72;
  const secondary = hasHybrid ? secondaryCandidate[0] : undefined;

  const meta = ARCHETYPE_CATALOG[primary];
  const secondaryMeta = secondary ? ARCHETYPE_CATALOG[secondary] : undefined;

  const evidence: PersonalitySignal[] = [
    {
      signal: "Project Breadth",
      value: `${input.repositoriesTouched} active repositories`,
      weight: 0.35,
    },
    {
      signal: "Language Hopping",
      value: `${input.activeLanguageCount} languages (${input.topLanguageName} ${input.topLanguageShare.toFixed(0)}%)`,
      weight: 0.35,
    },
    {
      signal: "Collab Footprint",
      value: `${input.pullRequests} PRs · ${input.openSourcePrCount} external OSS PRs`,
      weight: 0.3,
    },
  ];

  return {
    primary,
    secondary,
    title: meta.title,
    hybridTitle: secondaryMeta
      ? `${meta.title} × ${secondaryMeta.title.replace("THE ", "")}`
      : undefined,
    tagline: meta.tagline,
    description: meta.description,
    disclaimer:
      "Playful GitWrapped archetype derived transparently from observable repository, language, and PR distribution — never a scientific metric or measure of engineering ability.",
    dominantColor: meta.dominantColor,
    evidence,
  };
}
