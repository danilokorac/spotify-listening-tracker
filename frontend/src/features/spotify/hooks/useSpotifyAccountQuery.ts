import { useQuery } from "@tanstack/react-query";
import { isNotSignedIn } from "api/client";
import { getSpotifyAccount } from "../api/getSpotifyAccount";

export const useSpotifyAccountQuery = () =>
  useQuery({
    queryKey: ["spotify-account"],
    queryFn: getSpotifyAccount,
    retry: (failures, error) => failures < 1 && !isNotSignedIn(error),
  });
