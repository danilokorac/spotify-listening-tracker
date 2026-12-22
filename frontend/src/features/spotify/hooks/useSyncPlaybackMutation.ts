import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncPlayback } from "../api/syncPlaybacks";

export const useSyncPlaybackMutation = (accountUuid: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => syncPlayback(accountUuid),
    // Every query on the page depends on the synced plays.
    onSuccess: () => queryClient.invalidateQueries(),
  });
};
