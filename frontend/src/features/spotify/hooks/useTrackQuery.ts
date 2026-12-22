import { useQuery } from "@tanstack/react-query";
import { isNotFound } from "api/client";
import { getTrack } from "../api/getDetails";
import type { TimelineGroupBy } from "../api/getTimeline";
import type { StatsPeriod } from "../api/statsPeriod";

export const useTrackQuery = (
  id: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) =>
  useQuery({
    queryKey: ["spotify-track", id, period, groupBy],
    queryFn: () => getTrack(id, period, groupBy),
    // Keep the old numbers while the period changes, but never show another track.
    placeholderData: (previous) =>
      previous?.spotifyTrackId === id ? previous : undefined,
    retry: (failures, error) => failures < 1 && !isNotFound(error),
  });
