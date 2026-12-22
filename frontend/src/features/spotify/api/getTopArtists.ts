import { api } from "api/client";
import type { StatsPeriod } from "./statsPeriod";

export interface TopArtistResponse {
  spotifyArtistId: string | null;
  artistName: string;
  imageUrl: string | null;
  playCount: number;
  totalMinutes: number;
}

export const getTopArtists = async (period: StatsPeriod, limit: number) => {
  const res = await api.get<TopArtistResponse[]>(
    "/api/spotify/stats/top-artists",
    {
      params: { period, limit },
    },
  );

  return res.data;
};
