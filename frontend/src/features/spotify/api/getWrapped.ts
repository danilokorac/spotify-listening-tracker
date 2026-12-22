import { api } from "api/client";
import type { CalendarDay } from "./getCalendar";
import type { TopArtistResponse } from "./getTopArtists";
import type { TopTrackResponse } from "./getTopTracks";

export interface WrappedResponse {
  year: number;
  month: number | null;
  totalMinutes: number;
  totalPlays: number;
  uniqueTracks: number;
  uniqueArtists: number;
  newArtists: number | null;
  activeDays: number;
  longestStreak: number;
  bestDay: CalendarDay;
  peakHour: number;
  topTracks: TopTrackResponse[];
  topArtists: TopArtistResponse[];
}

/** Months with music as "2026-03", newest first. */
export const getWrappedMonths = async () => {
  const res = await api.get<string[]>("/api/spotify/wrapped/months");
  return res.data;
};

/** The period is a month such as "2026-03" or a year such as "2026". */
export const getWrapped = async (period: string) => {
  const [year, month] = period.split("-").map(Number);
  const res = await api.get<WrappedResponse>("/api/spotify/wrapped", {
    params: { year, month },
  });
  return res.data;
};
