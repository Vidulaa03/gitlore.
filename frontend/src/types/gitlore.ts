export type BrandColor = "orange" | "lime" | "purple" | "pink" | "black" | "cream";

export type ArchetypeId =
  | "THE_SIDE_QUEST_ADDICT"
  | "THE_MASTER_BUILDER"
  | "THE_2AM_CLUB"
  | "THE_GROUP_PROJECT_SURVIVOR"
  | "THE_LANGUAGE_HOPPER"
  | "THE_FIX_IT_FREAK"
  | "THE_ONE_PERSON_ARMY";

export interface LanguageStat {
  name: string;
  percentage: number;
  bytes: number;
  repoCount: number;
  color: string;
  quips: string;
}

export interface MonthlyActivity {
  month: string;
  commits: number;
  pullRequests: number;
  issues: number;
  contributions: number;
}

export interface WeekdayActivity {
  day: string;
  contributions: number;
}

export interface HeatmapCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface HighlightRepo {
  name: string;
  fullName: string;
  description: string;
  primaryLanguage: string;
  commits: number;
  pullRequests: number;
  stars: number;
  isPrivate: boolean;
  url?: string;
}

export interface CollaboratorInsight {
  username: string;
  interactions: number;
  sharedRepos: number;
  roleLabel: string;
}

export interface PersonalitySignal {
  signal: string;
  value: string;
  weight: number;
}

export interface DeveloperPersonality {
  primary: ArchetypeId;
  title: string;
  hybridTitle?: string;
  secondary?: ArchetypeId;
  tagline: string;
  description: string;
  disclaimer: string;
  dominantColor: BrandColor;
  evidence: PersonalitySignal[];
}

export interface AchievementItem {
  id: string;
  code: string;
  name: string;
  description: string;
  criteria: string;
  unlocked: boolean;
  progressLabel: string;
  tier: "bronze" | "silver" | "gold" | "mythic";
  accent: BrandColor;
  unlockedAt?: string;
}

export interface PlotTwist {
  headline: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
}

export type RoastCategoryKey =
  | "commitment_issues"
  | "language_obsession"
  | "repo_graveyard"
  | "commit_habits"
  | "chaotic_month";

export interface RoastCategoryItem {
  category: RoastCategoryKey;
  label: string;
  headline: string;
  roast: string;
  receipt: string;
}

export interface RoastLine {
  intensity: "mild" | "spicy" | "unhinged";
  headline: string;
  roast: string;
  receipt: string;
  categories?: RoastCategoryItem[];
}

export interface StarterPackItem {
  title: string;
  subtitle: string;
  sticker: string;
  accent: BrandColor;
  icon: "folder" | "code" | "flame" | "clock";
}

export interface CodingConfession {
  id: string;
  confession: string;
  receipt: string;
  isGeneratedCommentary: boolean;
}

export interface YearComparison {
  year: number;
  totalCommits: number;
  totalContributions: number;
  topLanguage: string;
  repositoriesTouched: number;
  archetype: string;
}

export interface AnnualRecapData {
  year: number;
  isDemo: boolean;
  generatedAt: string;
  user: {
    username: string;
    displayName: string;
    avatarUrl?: string;
    memberSinceYear: number;
    includePrivateRepos: boolean;
  };
  totals: {
    commits: number;
    contributions: number;
    repositoriesTouched: number;
    pullRequests: number;
    issuesOpened: number;
    longestStreakDays: number | null;
    longestInactiveGapDays?: number | null;
    activeDays: number;
  };
  metricDefinitions: {
    commits: string;
    contributions: string;
    pullRequests: string;
    issues: string;
    streak: string;
  };
  topLanguage: LanguageStat;
  languages: LanguageStat[];
  monthlyActivity: MonthlyActivity[];
  weekdayActivity: WeekdayActivity[];
  heatmap: HeatmapCell[];
  peakMonth: string;
  peakWeekday: string;
  mainCharacterRepo: HighlightRepo;
  collaborators: CollaboratorInsight[];
  openSourcePrCount: number;
  personality: DeveloperPersonality;
  plotTwist: PlotTwist;
  achievements: AchievementItem[];
  roasts: RoastLine[];
  starterPack?: StarterPackItem[];
  confessions?: CodingConfession[];
  yearComparisons: YearComparison[];
}
