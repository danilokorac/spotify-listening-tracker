import { Navigate, useSearchParams } from "react-router-dom";
import { storeAccountUuid } from "features/spotify/storage";

export const ConnectSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const accountUuid = searchParams.get("accountUuid");

  if (accountUuid) storeAccountUuid(accountUuid);

  return <Navigate to="/" replace />;
};
