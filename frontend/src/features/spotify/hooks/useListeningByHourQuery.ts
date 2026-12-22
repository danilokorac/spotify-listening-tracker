import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getListeningByHour } from "../api/getListeningByHour";
import type { StatsPeriod } from "../api/statsPeriod";

export const useListeningByHourQuery = (period: StatsPeriod) =>
  useQuery({
    queryKey: ["spotify-listening-by-hour", period],
    queryFn: () => getListeningByHour(period),
    placeholderData: keepPreviousData,
  });
