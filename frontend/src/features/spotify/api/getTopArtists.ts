import { api } from "api/client";

export interface TopArtistResponse {
  artistName: string;
  playCount: number;
  totalMinutes: number;
}

export const getTopArtists = async (accountUuid: string, limit = 10) => {
  const res = await api.get<TopArtistResponse[]>(
    "/api/spotify/stats/top-artists",
    {
      params: { accountUuid, limit },
    },
  );

  return res.data;
};
