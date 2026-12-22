import type { TimelineGroupBy } from "./getTimeline";

export type StatsPeriod = "LAST_7_DAYS" | "LAST_30_DAYS" | "ALL_TIME";

export const PERIOD_OPTIONS: ReadonlyArray<{
  value: StatsPeriod;
  label: string;
}> = [
  { value: "LAST_7_DAYS", label: "7 days" },
  { value: "LAST_30_DAYS", label: "30 days" },
  { value: "ALL_TIME", label: "All time" },
];

/** Groupings that give more than a bar or two for the period; the first is the default. */
export const GROUPINGS_BY_PERIOD: Record<StatsPeriod, TimelineGroupBy[]> = {
  LAST_7_DAYS: ["DAY"],
  LAST_30_DAYS: ["DAY", "WEEK"],
  ALL_TIME: ["WEEK", "DAY", "MONTH"],
};
