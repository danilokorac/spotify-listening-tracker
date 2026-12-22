import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getWrapped, getWrappedMonths } from "../api/getWrapped";

export const useWrappedMonthsQuery = () =>
  useQuery({
    queryKey: ["spotify-wrapped-months"],
    queryFn: getWrappedMonths,
  });

export const useWrappedQuery = (period?: string) =>
  useQuery({
    queryKey: ["spotify-wrapped", period],
    queryFn: () => getWrapped(period!),
    enabled: !!period,
    placeholderData: keepPreviousData,
  });
