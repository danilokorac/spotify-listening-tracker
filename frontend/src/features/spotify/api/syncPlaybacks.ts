import { api } from "api/client";

export interface SyncPlaybackResponse {
  fetchedCount: number;
  insertedCount: number;
  skippedCount: number;
  syncedAt: string;
}

export const syncPlayback = async (accountUuid: string) => {
  const response = await api.post<SyncPlaybackResponse>(
    "/api/spotify/playback/sync",
    null,
    {
      params: { accountUuid },
    },
  );

  return response.data;
};
