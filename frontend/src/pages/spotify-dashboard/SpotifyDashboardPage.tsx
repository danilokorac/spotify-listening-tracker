import { PiSparkleFill } from "react-icons/pi";
import { Link, useOutletContext } from "react-router-dom";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { Page } from "components/Page/Page";
import { SectionLabel } from "components/SectionLabel/SectionLabel";
import { Skeleton } from "components/Skeleton/Skeleton";
import type { SpotifyAccountResponse } from "features/spotify/api/getSpotifyAccount";
import { CalendarSection } from "features/spotify/components/CalendarSection/CalendarSection";
import { Highlights } from "features/spotify/components/Highlights/Highlights";
import { HourlySection } from "features/spotify/components/HourlySection/HourlySection";
import { OverviewCards } from "features/spotify/components/OverviewCards/OverviewCards";
import { ProfileHeader } from "features/spotify/components/ProfileHeader/ProfileHeader";
import { RecentlyPlayed } from "features/spotify/components/RecentlyPlayed/RecentlyPlayed";
import { PeriodControl } from "features/spotify/components/PeriodControl/PeriodControl";
import { TimelineCard } from "features/spotify/components/Timeline/TimelineCard";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { useOverviewQuery } from "features/spotify/hooks/useOverviewQuery";
import { useRecentPlaysQuery } from "features/spotify/hooks/useRecentPlaysQuery";
import { useTopArtistsQuery } from "features/spotify/hooks/useTopArtistsQuery";
import { useTopTracksQuery } from "features/spotify/hooks/useTopTracksQuery";
import { useStatsPeriod } from "features/spotify/hooks/useStatsPeriod";
import { useTimelineQuery } from "features/spotify/hooks/useTimelineQuery";
import { topArtistsLink, topTracksLink } from "features/spotify/links";
import styles from "./SpotifyDashboardPage.module.scss";

const TOP_LIMIT = 5;
const RECENT_LIMIT = 20;

export const SpotifyDashboardPage = () => {
  const account = useOutletContext<SpotifyAccountResponse>();
  const { period, setPeriod, groupBy, setGroupBy } = useStatsPeriod();

  const overview = useOverviewQuery(period);
  const topTracks = useTopTracksQuery(period, TOP_LIMIT);
  const topArtists = useTopArtistsQuery(period, TOP_LIMIT);

  const recentPlays = useRecentPlaysQuery(RECENT_LIMIT);

  const timeline = useTimelineQuery(period, groupBy);

  if (overview.isError && !overview.data) {
    return <ErrorScreen onRetry={() => overview.refetch()} />;
  }

  const topTrack = topTracks.data?.[0];
  const topArtist = topArtists.data?.[0];

  return (
    <Page>
      <ProfileHeader account={account} />

      <div className={styles.period}>
        <PeriodControl value={period} onChange={setPeriod} />
        <Link to="/wrapped" className={styles.wrapped}>
          <PiSparkleFill aria-hidden />
          Your Wrapped
        </Link>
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
              <Highlights
                topTrack={topTrack}
                topArtist={topArtist}
                period={period}
              />
            )}
            <div className={styles.grid}>
              <TopTracks
                tracks={topTracks.data}
                period={period}
                showAllHref={topTracksLink(period)}
              />
              <TopArtists
                artists={topArtists.data}
                period={period}
                showAllHref={topArtistsLink(period)}
              />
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
            <TimelineCard
              data={timeline.data}
              period={period}
              groupBy={groupBy}
              onGroupByChange={setGroupBy}
            />
            <HourlySection period={period} />
            <CalendarSection />
          </div>
        </section>
      </main>
    </Page>
  );
};
