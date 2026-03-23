import { api } from "api/client";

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
  peakHourLabel: string;
  peakHourMinutes: number;
}

export interface HourlyResponse {
  points: HourlyPointResponse[];
  summary: HourlySummary;
}

export const getListeningByHour = async (accountUuid: string) => {
  const res = await api.get<HourlyResponse>(
    "/api/spotify/stats/listening-by-hour",
    { params: { accountUuid } },
  );
  return res.data;
};
