import { OverviewCards } from "features/spotify/components/OverviewCards/OverviewCards";
import { TimelineSection } from "features/spotify/components/Timeline/TimelineSection";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { useOverviewQuery } from "features/spotify/hooks/useOverviewQuery";
import styles from "./SpotifyDashboardPage.module.scss";

const ACCOUNT_UUID = "4125d951-ac20-4bd3-9dfa-8b603b1a185b";

export const SpotifyDashboardPage = () => {
  const { data } = useOverviewQuery(ACCOUNT_UUID);

  if (!data) return <div>Loading...</div>;

  return (
    <div className={styles.container}>
      <h1>Spotify Dashboard</h1>

      <OverviewCards {...data} />

      <TimelineSection accountUuid={ACCOUNT_UUID} />

      <div className={styles.grid}>
        <TopTracks accountUuid={ACCOUNT_UUID} />
        <TopArtists accountUuid={ACCOUNT_UUID} />
      </div>
    </div>
  );
};
