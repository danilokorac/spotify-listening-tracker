import { api } from "api/client";

export const disconnectSpotifyAccount = async () => {
  await api.delete("/api/spotify/account/disconnect");
};
