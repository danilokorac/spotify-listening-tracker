import { useMutation } from "@tanstack/react-query";
import { clearStoredAccount } from "../storage";
import { disconnectSpotifyAccount } from "../api/disconnectSpotifyAccount";

export const useDisconnectSpotifyMutation = (accountUuid: string) =>
  useMutation({
    mutationFn: () => disconnectSpotifyAccount(accountUuid),
    onSuccess: () => {
      clearStoredAccount();
      window.location.reload();
    },
  });
