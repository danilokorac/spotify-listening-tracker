import { api } from "api/client";

export interface OverviewResponse {
  totalMinutes: number;
  totalHours: number;
  totalDays: number;
  totalPlays: number;
}

export const getOverview = async (accountUuid: string) => {
  const res = await api.get<OverviewResponse>(`/api/spotify/stats/overview`, {
    params: { accountUuid },
  });
  return res.data;
};
