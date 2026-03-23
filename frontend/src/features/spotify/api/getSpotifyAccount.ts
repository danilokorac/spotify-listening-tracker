import { api } from "api/client";

export interface SpotifyAccountResponse {
  uuid: string;
  spotifyUserId: string;
  displayName: string;
  email: string | null;
  active: boolean;
  trackingSince: string | null;
  lastSyncedAt: string | null;
}

export const getSpotifyAccount = async (accountUuid: string) => {
  const response = await api.get<SpotifyAccountResponse>(
    "/api/spotify/account",
    {
      params: { accountUuid },
    },
  );

  return response.data;
};
