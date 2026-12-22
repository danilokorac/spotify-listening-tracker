import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTopTracks } from "../api/getTopTracks";
import type { StatsPeriod } from "../api/statsPeriod";
import { artworkRefetchInterval } from "./artworkRefetchInterval";

export const useTopTracksQuery = (
  accountUuid: string,
  period: StatsPeriod,
  limit: number,
) =>
  useQuery({
    queryKey: ["spotify-top-tracks", accountUuid, period, limit],
    queryFn: () => getTopTracks(accountUuid, period, limit),
    enabled: !!accountUuid,
    placeholderData: keepPreviousData,
    refetchInterval: artworkRefetchInterval,
  });
