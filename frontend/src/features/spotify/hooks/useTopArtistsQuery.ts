import { useQuery } from "@tanstack/react-query";
import { getTopArtists } from "../api/getTopArtists";

export const useTopArtistsQuery = (accountUuid: string, limit = 10) =>
  useQuery({
    queryKey: ["spotify-top-artists", accountUuid, limit],
    queryFn: () => getTopArtists(accountUuid, limit),
    enabled: !!accountUuid,
  });
