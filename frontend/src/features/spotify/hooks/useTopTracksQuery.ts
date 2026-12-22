import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTopTracks } from "../api/getTopTracks";
import type { StatsPeriod } from "../api/statsPeriod";
import { artworkRefetchInterval } from "./artworkRefetchInterval";

export const useTopTracksQuery = (period: StatsPeriod, limit: number) =>
  useQuery({
    queryKey: ["spotify-top-tracks", period, limit],
    queryFn: () => getTopTracks(period, limit),
    placeholderData: keepPreviousData,
    refetchInterval: artworkRefetchInterval,
  });
