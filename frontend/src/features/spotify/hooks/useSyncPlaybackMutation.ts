import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncPlayback } from "../api/syncPlaybacks";

export const useSyncPlaybackMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => syncPlayback(),
    // Every query on the page depends on the synced plays.
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
