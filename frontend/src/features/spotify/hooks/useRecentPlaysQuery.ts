import { useQuery } from "@tanstack/react-query";
import { getRecentPlays } from "../api/getRecentPlays";
import { artworkRefetchInterval } from "./artworkRefetchInterval";

export const useRecentPlaysQuery = (limit: number) =>
  useQuery({
    queryKey: ["spotify-recent", limit],
    queryFn: () => getRecentPlays(limit),
    refetchInterval: artworkRefetchInterval,
  });
