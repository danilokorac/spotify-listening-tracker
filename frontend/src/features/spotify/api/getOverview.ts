import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export interface OverviewResponse {
  totalMinutes: number;
  totalPlays: number;
  uniqueArtists: number;
  uniqueTracks: number;
  averageMinutesPerDay: number;
  changePercent: number | null;
}

export const getOverview = async (accountUuid: string, period: StatsPeriod) => {
  const res = await api.get<OverviewResponse>(`/api/spotify/stats/overview`, {
    params: { accountUuid, period },
  });
  return res.data;
};
