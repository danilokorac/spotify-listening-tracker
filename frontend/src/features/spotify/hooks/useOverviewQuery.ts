import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getOverview } from "../api/getOverview";
import type { StatsPeriod } from "../api/statsPeriod";

export const useOverviewQuery = (
  accountUuid: string,
  period: StatsPeriod,
) =>
  useQuery({
    queryKey: ["spotify-overview", accountUuid, period],
    queryFn: () => getOverview(accountUuid, period),
    enabled: !!accountUuid,
    placeholderData: keepPreviousData,
  });
