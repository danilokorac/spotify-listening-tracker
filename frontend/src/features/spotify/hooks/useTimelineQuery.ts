import { useQuery } from "@tanstack/react-query";
import { getTimeline, type TimelineGroupBy } from "../api/getTimeline";

export const useTimelineQuery = (
  accountUuid: string,
  groupBy: TimelineGroupBy = "DAY",
) =>
  useQuery({
    queryKey: ["spotify-timeline", accountUuid, groupBy],
    queryFn: () => getTimeline(accountUuid, groupBy),
    enabled: !!accountUuid,
  });
