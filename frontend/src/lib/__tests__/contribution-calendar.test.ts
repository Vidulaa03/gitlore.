import { describe, expect, it } from "vitest";
import {
  alignHeatmapWeeks,
  createYearHeatmap,
} from "@/lib/contribution-calendar";

describe("contribution calendar", () => {
  it("includes every day in common and leap years", () => {
    expect(createYearHeatmap(2026, new Map())).toHaveLength(365);
    expect(createYearHeatmap(2024, new Map())).toHaveLength(366);
  });

  it("aligns dates to Sunday-first calendar weeks", () => {
    const heatmap = createYearHeatmap(2026, new Map());
    const weeks = alignHeatmapWeeks(heatmap);

    expect(weeks).toHaveLength(53);
    expect(weeks[0]).toEqual([
      null,
      null,
      null,
      null,
      expect.objectContaining({ date: "2026-01-01" }),
      expect.objectContaining({ date: "2026-01-02" }),
      expect.objectContaining({ date: "2026-01-03" }),
    ]);
    expect(weeks[1][0]).toMatchObject({ date: "2026-01-04" });
    expect(weeks[52][4]).toMatchObject({ date: "2026-12-31" });
  });
});
