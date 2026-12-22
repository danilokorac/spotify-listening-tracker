import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCalendar } from "../api/getCalendar";

export const useCalendarQuery = (year?: number) =>
  useQuery({
    queryKey: ["spotify-calendar", year],
    queryFn: () => getCalendar(year),
    placeholderData: keepPreviousData,
  });
