import { useQuery } from "@tanstack/react-query";
import { getOverview } from "../api/getOverview";

export const useOverviewQuery = (accountUuid: string) =>
  useQuery({
    queryKey: ["spotify-overview", accountUuid],
    queryFn: () => getOverview(accountUuid),
    enabled: !!accountUuid,
  });
