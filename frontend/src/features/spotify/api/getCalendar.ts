import { api } from "api/client";

export interface CalendarDay {
  date: string;
  totalMinutes: number;
  totalPlays: number;
}

export interface CalendarResponse {
  year: number;
  availableYears: number[];
  days: CalendarDay[];
  currentStreak: number;
  longestStreak: number;
}

/** Without a year, returns the current one. */
export const getCalendar = async (year?: number) => {
  const res = await api.get<CalendarResponse>("/api/spotify/stats/calendar", {
    params: { year },
  });
  return res.data;
};
