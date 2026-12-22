import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export type TimelineGroupBy = "DAY" | "WEEK" | "MONTH";

export interface TimelinePointResponse {
  label: string;
  totalMinutes: number;
  totalPlays: number;
  peak: boolean;
}

export interface TimelineSummary {
  totalMinutes: number;
  averageMinutes: number;
  bestPeriodLabel: string | null;
  bestPeriodMinutes: number;
}

export interface TimelineResponse {
  points: TimelinePointResponse[];
  summary: TimelineSummary;
}

export const getTimeline = async (
  accountUuid: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) => {
  const res = await api.get<TimelineResponse>("/api/spotify/stats/timeline", {
    params: { accountUuid, period, groupBy },
  });

  return res.data;
};
