import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export interface OverviewResponse {
  totalMinutes: number;
  totalPlays: number;
  uniqueArtists: number;
  uniqueTracks: number;
  activeDays: number;
  averageMinutesPerActiveDay: number;
  changePercent: number | null;
}

export const getOverview = async (period: StatsPeriod) => {
  const res = await api.get<OverviewResponse>(`/api/spotify/stats/overview`, {
    params: { period },
  });
  return res.data;
};
