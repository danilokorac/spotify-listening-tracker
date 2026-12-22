import { api } from "api/client";

export interface SyncPlaybackResponse {
  fetchedCount: number;
  insertedCount: number;
  skippedCount: number;
  syncedAt: string;
}

export const syncPlayback = async () => {
  const response = await api.post<SyncPlaybackResponse>(
    "/api/spotify/playback/sync",
  );

  return response.data;
};
