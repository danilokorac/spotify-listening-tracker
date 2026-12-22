import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTimeline, type TimelineGroupBy } from "../api/getTimeline";
import type { StatsPeriod } from "../api/statsPeriod";

export const useTimelineQuery = (
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) =>
  useQuery({
    queryKey: ["spotify-timeline", period, groupBy],
    queryFn: () => getTimeline(period, groupBy),
    placeholderData: keepPreviousData,
  });
