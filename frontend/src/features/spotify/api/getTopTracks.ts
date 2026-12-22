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

export const getTopTracks = async (accountUuid: string, period: StatsPeriod, limit: number) => {
  const res = await api.get<TopTrackResponse[]>(
    "/api/spotify/stats/top-tracks",
    {
      params: { accountUuid, period, limit },
    },
  );

  return res.data;
};
