import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getTimeline, type TimelineGroupBy } from "../api/getTimeline";
import type { StatsPeriod } from "../api/statsPeriod";

export const useTimelineQuery = (
  accountUuid: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) =>
  useQuery({
    queryKey: ["spotify-timeline", accountUuid, period, groupBy],
    queryFn: () => getTimeline(accountUuid, period, groupBy),
    enabled: !!accountUuid,
    placeholderData: keepPreviousData,
  });
