import { Navigate, useParams } from "react-router-dom";
import { isNotFound } from "api/client";
import { BackLink } from "components/BackLink/BackLink";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";
import { Page } from "components/Page/Page";
import { Stack } from "components/Stack/Stack";
import { DetailHero } from "features/spotify/components/DetailHero/DetailHero";
import { DetailStats } from "features/spotify/components/DetailStats/DetailStats";
import { PeriodControl } from "features/spotify/components/PeriodControl/PeriodControl";
import { TimelineCard } from "features/spotify/components/Timeline/TimelineCard";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { useArtistQuery } from "features/spotify/hooks/useArtistQuery";
import { useStatsPeriod } from "features/spotify/hooks/useStatsPeriod";
import { dashboardLink } from "features/spotify/links";

export const ArtistPage = () => {
  const { id = "" } = useParams();
  const { period, setPeriod, groupBy, setGroupBy } = useStatsPeriod();
  const { data, isError, error, refetch } = useArtistQuery(id, period, groupBy);

  if (isNotFound(error)) return <Navigate to="/" replace />;
  if (isError && !data) return <ErrorScreen onRetry={() => refetch()} />;
  if (!data) return <LoadingScreen />;

  return (
    <Page>
      <BackLink to={dashboardLink(period)} />
      <DetailHero
        variant="artist"
        id={data.spotifyArtistId}
        title={data.artistName}
        subtitle={`${data.uniqueTracks.toLocaleString()} different ${data.uniqueTracks === 1 ? "track" : "tracks"} played`}
        imageUrl={data.imageUrl}
      />
      <Stack>
        <PeriodControl value={period} onChange={setPeriod} />
        <DetailStats
          totals={data.totals}
          playsDetail={`${data.uniqueTracks.toLocaleString()} different tracks`}
          rankDetail="among your artists"
        />
        <TimelineCard
          data={data.timeline}
          period={period}
          groupBy={groupBy}
          onGroupByChange={setGroupBy}
        />
        <TopTracks tracks={data.topTracks} period={period} />
      </Stack>
    </Page>
  );
};
