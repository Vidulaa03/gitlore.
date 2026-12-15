import type { HeatmapCell } from "@/types/gitlore";

export type HeatmapWeek = (HeatmapCell | null)[];

export function createYearHeatmap(
  year: number,
  dayCounts: ReadonlyMap<string, number>
): HeatmapCell[] {
  const start = Date.UTC(year, 0, 1);
  const dayCount = (Date.UTC(year + 1, 0, 1) - start) / 86_400_000;

  return Array.from({ length: dayCount }, (_, index) => {
    const date = new Date(start + index * 86_400_000).toISOString().slice(0, 10);
    const count = dayCounts.get(date) ?? 0;
    const level: HeatmapCell["level"] =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
    return { date, count, level };
  });
}

export function alignHeatmapWeeks(cells: readonly HeatmapCell[]): HeatmapWeek[] {
  if (cells.length === 0) return [];

  const firstDay = new Date(`${cells[0].date}T00:00:00Z`).getUTCDay();
  const weeks: HeatmapWeek[] = [];
  let week: HeatmapWeek = Array.from({ length: firstDay }, () => null);

  for (const cell of cells) {
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
    week.push(cell);
  }

  if (week.length > 0) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  return weeks;
}
