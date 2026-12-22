import { useMutation } from "@tanstack/react-query";
import { disconnectSpotifyAccount } from "../api/disconnectSpotifyAccount";

export const useDisconnectSpotifyMutation = () =>
  useMutation({
    mutationFn: disconnectSpotifyAccount,
    onSuccess: () => window.location.assign(import.meta.env.BASE_URL),
  });
