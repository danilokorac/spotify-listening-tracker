import { useState } from "react";
import { OverviewCards } from "features/spotify/components/OverviewCards/OverviewCards";
import { TimelineSection } from "features/spotify/components/Timeline/TimelineSection";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { QuickInsights } from "features/spotify/components/QuickInsights/QuickInsights";
import { SectionLabel } from "components/SectionLabel/SectionLabel";
import { HourlySection } from "features/spotify/components/HourlySection/HourlySection";
import { useOverviewQuery } from "features/spotify/hooks/useOverviewQuery";
import { useTopTracksQuery } from "features/spotify/hooks/useTopTracksQuery";
import { useTopArtistsQuery } from "features/spotify/hooks/useTopArtistsQuery";
import { useTimelineQuery } from "features/spotify/hooks/useTimelineQuery";
import styles from "./SpotifyDashboardPage.module.scss";
import { useSyncPlaybackMutation } from "features/spotify/hooks/useSyncPlaybackMutation";
import { ProfileHeader } from "features/spotify/components/ProfileHeader/ProfileHeader";
import { useSpotifyAccountQuery } from "features/spotify/hooks/useSpotifyAccountQuery";
import { useDisconnectSpotifyMutation } from "features/spotify/hooks/useDisconnectSpotifyMutation";
import type { TimelineGroupBy } from "features/spotify/api/getTimeline";

export const SpotifyDashboardPage = () => {
  const accountUuid = localStorage.getItem("spotifyAccountUuid") ?? "";
  // shared groupBy so QuickInsights and TimelineSection stay in sync
  const [timelineGroupBy, setTimelineGroupBy] =
    useState<TimelineGroupBy>("DAY");

  const { data: account } = useSpotifyAccountQuery(accountUuid);
  const { data: overview } = useOverviewQuery(accountUuid);
  const { data: topTracks } = useTopTracksQuery(accountUuid, 5);
  const { data: topArtists } = useTopArtistsQuery(accountUuid, 5);
  const { data: timeline } = useTimelineQuery(accountUuid, timelineGroupBy);

  const syncMutation = useSyncPlaybackMutation(accountUuid);
  const disconnectMutation = useDisconnectSpotifyMutation(accountUuid);

  if (!accountUuid) {
    return (
      <div className={styles.connectContainer}>
        <div className={styles.connectCard}>
          <div className={styles.connectLogo}>♫</div>
          <h1 className={styles.connectTitle}>Spotify Dashboard</h1>
          <p className={styles.connectSubtitle}>
            Connect your Spotify account to start tracking your listening
            history.
          </p>
          <button
            className={styles.connectButton}
            onClick={() =>
              (window.location.href =
                "http://localhost:8080/api/spotify/auth/login")
            }
          >
            Connect Spotify
          </button>
        </div>
      </div>
    );
  }

  if (!account || !overview) return <div>Loading...</div>;

  const syncMessage = syncMutation.data
    ? syncMutation.data.insertedCount > 0
      ? `Synced ${syncMutation.data.insertedCount} new tracks (${syncMutation.data.fetchedCount} fetched, ${syncMutation.data.skippedCount} skipped).`
      : `No new tracks found (${syncMutation.data.fetchedCount} fetched, ${syncMutation.data.skippedCount} skipped).`
    : null;

  return (
    <div className={styles.container}>
      {/* ── Profile ───────────────────────────────────────── */}
      <ProfileHeader
        displayName={account.displayName}
        email={account.email}
        trackingSince={account.trackingSince}
        onSync={() => syncMutation.mutate()}
        isSyncing={syncMutation.isPending}
        lastSyncedAt={syncMutation.data?.syncedAt ?? account.lastSyncedAt}
        syncMessage={syncMessage}
        syncError={
          syncMutation.isError ? "Sync failed. Please try again." : null
        }
        onDisconnect={() => disconnectMutation.mutate()}
        isDisconnecting={disconnectMutation.isPending}
      />

      {/* ── Overview ──────────────────────────────────────── */}
      <section className={styles.section}>
        <SectionLabel>Overview</SectionLabel>
        <OverviewCards {...overview} />
      </section>

      {/* ── Insights ─────────────────────────────────────── */}
      <section className={styles.section}>
        <SectionLabel>Insights</SectionLabel>
        <QuickInsights
          topTrack={topTracks?.[0]}
          topArtist={topArtists?.[0]}
          timelineSummary={timeline?.summary}
          timelineGroupBy={timelineGroupBy}
        />
      </section>

      {/* ── Detailed Analytics ────────────────────────────── */}
      <section className={styles.section}>
        <SectionLabel>Detailed analytics</SectionLabel>
        <TimelineSection
          accountUuid={accountUuid}
          groupBy={timelineGroupBy}
          onGroupByChange={setTimelineGroupBy}
        />
        <div className={styles.cardRow}>
          <HourlySection accountUuid={accountUuid} />
        </div>
        <div className={styles.grid}>
          <TopTracks accountUuid={accountUuid} limit={5} />
          <TopArtists accountUuid={accountUuid} limit={5} />
        </div>
      </section>
    </div>
  );
};
