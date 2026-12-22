import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export interface TopTrackResponse {
  spotifyTrackId: string;
  trackName: string;
  artistName: string;
  imageUrl: string | null;
  playCount: number;
  totalMinutes: number;
}

export const getTopTracks = async (period: StatsPeriod, limit: number) => {
  const res = await api.get<TopTrackResponse[]>(
    "/api/spotify/stats/top-tracks",
    {
      params: { period, limit },
    },
  );

  return res.data;
};
