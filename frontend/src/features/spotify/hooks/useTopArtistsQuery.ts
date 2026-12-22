import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTopArtists } from "../api/getTopArtists";
import type { StatsPeriod } from "../api/statsPeriod";
import { artworkRefetchInterval } from "./artworkRefetchInterval";

export const useTopArtistsQuery = (
  accountUuid: string,
  period: StatsPeriod,
  limit: number,
) =>
  useQuery({
    queryKey: ["spotify-top-artists", accountUuid, period, limit],
    queryFn: () => getTopArtists(accountUuid, period, limit),
    enabled: !!accountUuid,
    placeholderData: keepPreviousData,
    refetchInterval: artworkRefetchInterval,
  });
