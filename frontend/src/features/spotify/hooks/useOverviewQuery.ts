import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getOverview } from "../api/getOverview";
import type { StatsPeriod } from "../api/statsPeriod";

export const useOverviewQuery = (period: StatsPeriod) =>
  useQuery({
    queryKey: ["spotify-overview", period],
    queryFn: () => getOverview(period),
    placeholderData: keepPreviousData,
  });
