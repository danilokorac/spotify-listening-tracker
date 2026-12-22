import { useState } from "react";
import { PiSpotifyLogoFill, PiWarningCircleFill } from "react-icons/pi";
import { connectSpotify, isNotFound } from "api/client";
import { Button } from "components/Button/Button";
import { MessageScreen } from "components/MessageScreen/MessageScreen";
import { SectionLabel } from "components/SectionLabel/SectionLabel";
import { SegmentedControl } from "components/SegmentedControl/SegmentedControl";
import { Skeleton } from "components/Skeleton/Skeleton";
import type { SpotifyAccountResponse } from "features/spotify/api/getSpotifyAccount";
import type { TimelineGroupBy } from "features/spotify/api/getTimeline";
import {
  GROUPINGS_BY_PERIOD,
  PERIOD_OPTIONS,
  type StatsPeriod,
} from "features/spotify/api/statsPeriod";
import { Highlights } from "features/spotify/components/Highlights/Highlights";
import { HourlySection } from "features/spotify/components/HourlySection/HourlySection";
import { OverviewCards } from "features/spotify/components/OverviewCards/OverviewCards";
import { ProfileHeader } from "features/spotify/components/ProfileHeader/ProfileHeader";
import { TimelineSection } from "features/spotify/components/Timeline/TimelineSection";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { useOverviewQuery } from "features/spotify/hooks/useOverviewQuery";
import { useSpotifyAccountQuery } from "features/spotify/hooks/useSpotifyAccountQuery";
import { useTopArtistsQuery } from "features/spotify/hooks/useTopArtistsQuery";
import { useTopTracksQuery } from "features/spotify/hooks/useTopTracksQuery";
import { getStoredAccountUuid } from "features/spotify/storage";
import styles from "./SpotifyDashboardPage.module.scss";

const TOP_LIMIT = 5;

const ConnectScreen = () => (
  <MessageScreen
    icon={<PiSpotifyLogoFill aria-hidden />}
    title="See what you really listen to"
    message="Connect Spotify to track your listening time, top artists and top tracks."
    action={
      <Button onClick={connectSpotify}>Connect Spotify</Button>
    }
  />
);

const ErrorScreen = ({ onRetry }: { onRetry: () => void }) => (
  <MessageScreen
    icon={<PiWarningCircleFill aria-hidden />}
    title="Could not load your stats"
    message="The server is not responding. Check that the backend is running, then try again."
    action={<Button onClick={onRetry}>Try again</Button>}
  />
);

const Dashboard = ({ account }: { account: SpotifyAccountResponse }) => {
  const [period, setPeriod] = useState<StatsPeriod>("ALL_TIME");
  const [groupBy, setGroupBy] = useState<TimelineGroupBy>(
    GROUPINGS_BY_PERIOD.ALL_TIME[0],
  );

  const overview = useOverviewQuery(account.uuid, period);
  const topTracks = useTopTracksQuery(account.uuid, period, TOP_LIMIT);
  const topArtists = useTopArtistsQuery(account.uuid, period, TOP_LIMIT);

  const changePeriod = (next: StatsPeriod) => {
    setPeriod(next);
    setGroupBy(GROUPINGS_BY_PERIOD[next][0]);
  };

  if (overview.isError && !overview.data) {
    return <ErrorScreen onRetry={() => overview.refetch()} />;
  }

  const topTrack = topTracks.data?.[0];
  const topArtist = topArtists.data?.[0];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <ProfileHeader account={account} />

        <div className={styles.period}>
          <SegmentedControl
            label="Period"
            options={PERIOD_OPTIONS}
            value={period}
            onChange={changePeriod}
          />
        </div>

        <main>
          <section className={styles.section}>
            <SectionLabel>Overview</SectionLabel>
            {overview.data ? (
              <OverviewCards overview={overview.data} period={period} />
            ) : (
              <Skeleton height={138} />
            )}
          </section>

          <section className={styles.section}>
            <SectionLabel>Favourites</SectionLabel>
            <div className={styles.stack}>
              {topTrack && topArtist && (
                <Highlights topTrack={topTrack} topArtist={topArtist} />
              )}
              <div className={styles.grid}>
                <TopTracks tracks={topTracks.data} />
                <TopArtists artists={topArtists.data} />
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <SectionLabel>Habits</SectionLabel>
            <div className={styles.stack}>
              <TimelineSection
                accountUuid={account.uuid}
                period={period}
                groupBy={groupBy}
                onGroupByChange={setGroupBy}
              />
              <HourlySection accountUuid={account.uuid} period={period} />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export const SpotifyDashboardPage = () => {
  const accountUuid = getStoredAccountUuid();
  const account = useSpotifyAccountQuery(accountUuid);

  if (!accountUuid || isNotFound(account.error)) return <ConnectScreen />;
  if (account.data) return <Dashboard account={account.data} />;
  if (account.isError) return <ErrorScreen onRetry={() => account.refetch()} />;

  return (
    <div className={styles.page}>
      <div className={styles.container} role="status" aria-label="Loading">
        <div className={styles.stack}>
          <Skeleton height={60} />
          <Skeleton height={138} />
          <Skeleton height={154} />
          <Skeleton height={400} />
        </div>
      </div>
    </div>
  );
};
