import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncPlayback } from "../api/syncPlaybacks";

export const useSyncPlaybackMutation = (accountUuid: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => syncPlayback(accountUuid),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["spotify-overview", accountUuid],
      });
      queryClient.invalidateQueries({
        queryKey: ["spotify-top-tracks", accountUuid],
      });
      queryClient.invalidateQueries({
        queryKey: ["spotify-top-artists", accountUuid],
      });
      queryClient.invalidateQueries({
        queryKey: ["spotify-timeline", accountUuid],
      });
    },
  });
};
