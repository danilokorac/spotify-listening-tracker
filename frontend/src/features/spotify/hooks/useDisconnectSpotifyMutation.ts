import { useMutation } from "@tanstack/react-query";
import { disconnectSpotifyAccount } from "../api/disconnectSpotifyAccount";

export const useDisconnectSpotifyMutation = (accountUuid: string) =>
  useMutation({
    mutationFn: () => disconnectSpotifyAccount(accountUuid),
    onSuccess: () => {
      localStorage.removeItem("spotifyAccountUuid");
      localStorage.removeItem("spotifyDisplayName");
      window.location.reload();
    },
  });
