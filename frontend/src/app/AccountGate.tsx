import { PiSpotifyLogoFill } from "react-icons/pi";
import { Outlet } from "react-router-dom";
import { connectSpotify, isNotFound, isNotSignedIn } from "api/client";
import { DemoBanner } from "components/DemoBanner/DemoBanner";
import { enterDemo, isDemo } from "demo/demoMode";
import { Button } from "components/Button/Button";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";
import { MessageScreen } from "components/MessageScreen/MessageScreen";
import { useSpotifyAccountQuery } from "features/spotify/hooks/useSpotifyAccountQuery";

/** Shows the pages behind it only to a signed-in user and passes them the account. */
export const AccountGate = () => {
  const account = useSpotifyAccountQuery();

  if (isNotSignedIn(account.error) || isNotFound(account.error)) {
    return (
      <MessageScreen
        icon={<PiSpotifyLogoFill aria-hidden />}
        title="See what you really listen to"
        message="Connect Spotify to track your listening time, top artists and top tracks."
        action={
          <>
            <Button onClick={connectSpotify}>Connect Spotify</Button>
            <Button variant="secondary" onClick={enterDemo}>
              Try the demo
            </Button>
          </>
        }
      />
    );
  }

  if (account.data) {
    return (
      <>
        {isDemo && <DemoBanner />}
        <Outlet context={account.data} />
      </>
    );
  }
  if (account.isError) return <ErrorScreen onRetry={() => account.refetch()} />;
  return <LoadingScreen />;
};
