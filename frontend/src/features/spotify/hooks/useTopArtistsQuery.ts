import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTopArtists } from "../api/getTopArtists";
import type { StatsPeriod } from "../api/statsPeriod";
import { artworkRefetchInterval } from "./artworkRefetchInterval";

export const useTopArtistsQuery = (period: StatsPeriod, limit: number) =>
  useQuery({
    queryKey: ["spotify-top-artists", period, limit],
    queryFn: () => getTopArtists(period, limit),
    placeholderData: keepPreviousData,
    refetchInterval: artworkRefetchInterval,
  });
