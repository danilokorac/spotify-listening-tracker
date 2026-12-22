import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export interface HourlyPointResponse {
  hour: number;
  label: string;
  totalMinutes: number;
  totalPlays: number;
  peak: boolean;
}

export interface HourlySummary {
  totalMinutes: number;
  averageMinutesPerActiveHour: number;
  peakHour: number;
  peakHourLabel: string | null;
  peakHourMinutes: number;
}

export interface HourlyResponse {
  points: HourlyPointResponse[];
  summary: HourlySummary;
}

export const getListeningByHour = async (accountUuid: string, period: StatsPeriod) => {
  const res = await api.get<HourlyResponse>(
    "/api/spotify/stats/listening-by-hour",
    { params: { accountUuid, period } },
  );
  return res.data;
};
