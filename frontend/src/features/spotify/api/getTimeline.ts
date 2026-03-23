import { api } from "api/client";

export type TimelineGroupBy = "DAY" | "WEEK" | "MONTH";

export interface TimelinePointResponse {
  label: string;
  totalMinutes: number;
  totalPlays: number;
  peak?: boolean;
}

export interface TimelineSummary {
  totalMinutes: number;
  averageMinutes: number;
  bestPeriodLabel: string;
  bestPeriodMinutes: number;
  changePercent: number | null;
}

export interface TimelineResponse {
  points: TimelinePointResponse[];
  summary: TimelineSummary;
}

export const getTimeline = async (
  accountUuid: string,
  groupBy: TimelineGroupBy = "DAY",
) => {
  const res = await api.get<TimelineResponse>("/api/spotify/stats/timeline", {
    params: { accountUuid, groupBy },
  });

  return res.data;
};
