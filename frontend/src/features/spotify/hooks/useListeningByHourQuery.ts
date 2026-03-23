import { useQuery } from "@tanstack/react-query";
import {
  getListeningByHour,
  type HourlyResponse,
} from "../api/getListeningByHour";

export const useListeningByHourQuery = (accountUuid: string) =>
  useQuery<HourlyResponse>({
    queryKey: ["listeningByHour", accountUuid],
    queryFn: () => getListeningByHour(accountUuid),
    enabled: !!accountUuid,
  });
