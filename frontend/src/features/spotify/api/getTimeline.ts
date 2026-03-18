import { api } from "api/client";

export type TimelineGroupBy = "DAY" | "WEEK" | "MONTH";

export interface TimelinePointResponse {
  label: string;
  totalMinutes: number;
  totalPlays: number;
}

export const getTimeline = async (
  accountUuid: string,
  groupBy: TimelineGroupBy = "DAY",
) => {
  const res = await api.get<TimelinePointResponse[]>(
    "/api/spotify/stats/timeline",
    {
      params: { accountUuid, groupBy },
    },
  );

  return res.data;
};
