import { api } from "api/client";

export const disconnectSpotifyAccount = async (accountUuid: string) => {
  await api.delete("/api/spotify/account/disconnect", {
    params: { accountUuid },
  });
};
