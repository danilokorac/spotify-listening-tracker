import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export const ConnectSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const accountUuid = searchParams.get("accountUuid");
    const displayName = searchParams.get("displayName");

    if (accountUuid) {
      localStorage.setItem("spotifyAccountUuid", accountUuid);
    }

    if (displayName) {
      localStorage.setItem("spotifyDisplayName", displayName);
    }

    navigate("/");
  }, [navigate, searchParams]);

  return <div>Connecting Spotify...</div>;
};
