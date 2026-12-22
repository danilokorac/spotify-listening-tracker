import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getListeningByHour } from "../api/getListeningByHour";
import type { StatsPeriod } from "../api/statsPeriod";

export const useListeningByHourQuery = (
  accountUuid: string,
  period: StatsPeriod,
) =>
  useQuery({
    queryKey: ["spotify-listening-by-hour", accountUuid, period],
    queryFn: () => getListeningByHour(accountUuid, period),
    enabled: !!accountUuid,
    placeholderData: keepPreviousData,
  });
