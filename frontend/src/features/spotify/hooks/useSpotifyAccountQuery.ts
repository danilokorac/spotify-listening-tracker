import { useQuery } from "@tanstack/react-query";
import { getSpotifyAccount } from "../api/getSpotifyAccount";

export const useSpotifyAccountQuery = (accountUuid: string) =>
  useQuery({
    queryKey: ["spotify-account", accountUuid],
    queryFn: () => getSpotifyAccount(accountUuid),
    enabled: !!accountUuid,
  });
