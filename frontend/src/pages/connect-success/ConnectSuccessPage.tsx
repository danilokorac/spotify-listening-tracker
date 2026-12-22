import { useQuery } from "@tanstack/react-query";
import { Navigate, useSearchParams } from "react-router-dom";
import { signIn } from "features/spotify/api/session";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";

export const ConnectSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code") ?? "";

  // A query rather than a mutation: the code works once, and queries are deduplicated.
  const session = useQuery({
    queryKey: ["sign-in", code],
    queryFn: () => signIn(code),
    enabled: !!code,
    retry: false,
    staleTime: Infinity,
    refetchInterval: false,
  });

  if (!code || session.isError) return <Navigate to="/connect/error" replace />;
  if (session.isSuccess) return <Navigate to="/" replace />;
  return <LoadingScreen />;
};
