import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { Page } from "components/Page/Page";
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
import { RecentlyPlayed } from "features/spotify/components/RecentlyPlayed/RecentlyPlayed";
import { TimelineSection } from "features/spotify/components/Timeline/TimelineSection";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { useOverviewQuery } from "features/spotify/hooks/useOverviewQuery";
import { useRecentPlaysQuery } from "features/spotify/hooks/useRecentPlaysQuery";
import { useTopArtistsQuery } from "features/spotify/hooks/useTopArtistsQuery";
import { useTopTracksQuery } from "features/spotify/hooks/useTopTracksQuery";
import styles from "./SpotifyDashboardPage.module.scss";

const TOP_LIMIT = 5;
const RECENT_LIMIT = 20;

export const SpotifyDashboardPage = () => {
  const account = useOutletContext<SpotifyAccountResponse>();
  const [period, setPeriod] = useState<StatsPeriod>("ALL_TIME");
  const [groupBy, setGroupBy] = useState<TimelineGroupBy>(
    GROUPINGS_BY_PERIOD.ALL_TIME[0],
  );

  const overview = useOverviewQuery(period);
  const topTracks = useTopTracksQuery(period, TOP_LIMIT);
  const topArtists = useTopArtistsQuery(period, TOP_LIMIT);

  const recentPlays = useRecentPlaysQuery(RECENT_LIMIT);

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
    <Page>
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

        {!!recentPlays.data?.length && (
          <section className={styles.section}>
            <SectionLabel>Recently played</SectionLabel>
            <RecentlyPlayed plays={recentPlays.data} />
          </section>
        )}

        <section className={styles.section}>
          <SectionLabel>Habits</SectionLabel>
          <div className={styles.stack}>
            <TimelineSection
              period={period}
              groupBy={groupBy}
              onGroupByChange={setGroupBy}
            />
            <HourlySection period={period} />
          </div>
        </section>
      </main>
    </Page>
  );
};
