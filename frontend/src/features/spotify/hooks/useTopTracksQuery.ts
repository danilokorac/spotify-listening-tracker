import { useQuery } from "@tanstack/react-query";
import { getTopTracks } from "../api/getTopTracks";

export const useTopTracksQuery = (accountUuid: string, limit = 10) =>
  useQuery({
    queryKey: ["spotify-top-tracks", accountUuid, limit],
    queryFn: () => getTopTracks(accountUuid, limit),
    enabled: !!accountUuid,
  });
