import { api } from "api/client";

export interface RecentPlayResponse {
  spotifyTrackId: string;
  trackName: string;
  artistName: string;
  imageUrl: string | null;
  playedAt: string;
}

export const getRecentPlays = async (limit: number) => {
  const res = await api.get<RecentPlayResponse[]>("/api/spotify/stats/recent", {
    params: { limit },
  });
  return res.data;
};
