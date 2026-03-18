import { api } from "api/client";

export interface TopTrackResponse {
  spotifyTrackId: string;
  trackName: string;
  artistName: string;
  playCount: number;
  totalMinutes: number;
}

export const getTopTracks = async (accountUuid: string, limit = 10) => {
  const res = await api.get<TopTrackResponse[]>(
    "/api/spotify/stats/top-tracks",
    {
      params: { accountUuid, limit },
    },
  );

  return res.data;
};
