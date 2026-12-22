import { useQuery } from "@tanstack/react-query";
import { isNotFound } from "api/client";
import { getArtist } from "../api/getDetails";
import type { TimelineGroupBy } from "../api/getTimeline";
import type { StatsPeriod } from "../api/statsPeriod";

export const useArtistQuery = (
  id: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) =>
  useQuery({
    queryKey: ["spotify-artist", id, period, groupBy],
    queryFn: () => getArtist(id, period, groupBy),
    // Keep the old numbers while the period changes, but never show another artist.
    placeholderData: (previous) =>
      previous?.spotifyArtistId === id ? previous : undefined,
    retry: (failures, error) => failures < 1 && !isNotFound(error),
  });
